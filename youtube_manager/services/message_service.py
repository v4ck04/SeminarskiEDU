"""Conversations between registered users and the administrator team.

A conversation belongs to one user; every administrator can read and answer
it. A message is "from the user" when its sender is the conversation owner;
everything else (including replies whose administrator was later deleted) is
from the team. Reading a conversation marks the other side's messages as read.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from config.settings import Settings
from core.enums import ConversationStatus, Role
from core.exceptions import NotFoundError, PermissionDeniedError, ValidationError
from database.connection import session_scope
from models import Conversation, Message, User
from repositories.activity_repository import ActivityRepository
from repositories.base import Repository, _escape_like
from services.auth_service import AuthService
from services.dto import ConversationDetail, ConversationPage, ConversationSummary, MessageItem
from utils.helpers import normalize_whitespace, truncate
from utils.validators import validate_length

SUBJECT_MIN, SUBJECT_MAX = 3, 150
BODY_MAX = 5000
PREVIEW_LENGTH = 90
NEW_CONVERSATIONS_PER_HOUR = 5
MESSAGES_PER_10_MIN = 30
ADMIN_FILTERS = ("open", "unread", "archived", "all")


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _from_user():  # noqa: ANN202
    """SQL condition: the message was written by the conversation owner."""
    return Message.sender_id == Conversation.user_id


class MessageService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    # --- helpers --------------------------------------------------------------------
    @staticmethod
    def _clean_body(body: str) -> str:
        body = (body or "").strip()
        if err := validate_length(body, max_length=BODY_MAX):
            raise ValidationError({"body": err})
        return body

    def _load(self, s: Session, viewer: User, conversation_id: int) -> Conversation:
        conv = s.scalar(
            select(Conversation)
            .options(selectinload(Conversation.messages).selectinload(Message.sender), selectinload(Conversation.user))
            .where(Conversation.id == conversation_id)
        )
        if conv is None:
            raise NotFoundError("messages.no_access")
        if viewer.role != Role.ADMIN and conv.user_id != viewer.id:
            raise PermissionDeniedError("messages.no_access")
        return conv

    def _unread_for(self, viewer: User, conv: Conversation) -> int:
        if conv.user_id == viewer.id:
            return sum(1 for m in conv.messages if m.sender_id != conv.user_id and m.read_at is None)
        return sum(1 for m in conv.messages if m.sender_id == conv.user_id and m.read_at is None)

    def _summary(self, viewer: User, conv: Conversation) -> ConversationSummary:
        last = conv.messages[-1] if conv.messages else None
        return ConversationSummary(
            id=conv.id, subject=conv.subject, status=conv.status.value, user_id=conv.user_id, user_name=conv.user.full_name,
            last_message_at=conv.last_message_at, preview=truncate(last.body.replace("\n", " "), PREVIEW_LENGTH) if last else "",
            unread=self._unread_for(viewer, conv),
        )

    def _rate_limit(self, s: Session, user: User, new_conversation: bool) -> None:
        if user.role == Role.ADMIN:
            return
        now = _now()
        if new_conversation:
            started = s.scalar(select(func.count()).select_from(Conversation).where(
                Conversation.user_id == user.id, Conversation.created_at >= now - timedelta(hours=1)))
            if started >= NEW_CONVERSATIONS_PER_HOUR:
                raise ValidationError(message_key="messages.rate_limited")
        sent = s.scalar(select(func.count()).select_from(Message).where(
            Message.sender_id == user.id, Message.created_at >= now - timedelta(minutes=10)))
        if sent >= MESSAGES_PER_10_MIN:
            raise ValidationError(message_key="messages.rate_limited")

    # --- both sides -------------------------------------------------------------------
    def unread_count(self, user_id: int) -> int:
        with session_scope() as s:
            user = s.get(User, user_id)
            if user is None or not user.is_active:
                return 0
            stmt = select(func.count()).select_from(Message).join(Conversation, Message.conversation_id == Conversation.id)
            if user.role == Role.ADMIN:
                stmt = stmt.where(_from_user(), Message.read_at.is_(None), Conversation.user_id != user.id)
            else:
                stmt = stmt.where(Conversation.user_id == user.id, Message.read_at.is_(None),
                                  or_(Message.sender_id.is_(None), Message.sender_id != user.id))
            return s.scalar(stmt) or 0

    def get_conversation(self, user_id: int, conversation_id: int, mark_read: bool = True) -> ConversationDetail:
        with session_scope() as s:
            viewer = AuthService.require_active_user(s, user_id)
            conv = self._load(s, viewer, conversation_id)
            if mark_read:
                now = _now()
                owner_view = conv.user_id == viewer.id
                for message in conv.messages:
                    from_owner = message.sender_id == conv.user_id
                    if message.read_at is None and from_owner != owner_view:
                        message.read_at = now
                s.flush()
            items = []
            for m in conv.messages:
                from_owner = m.sender_id == conv.user_id
                name = m.sender.full_name if m.sender else ""  # deleted administrator
                items.append(MessageItem(id=m.id, body=m.body, sender_name=name, from_user=from_owner,
                                         mine=m.sender_id == viewer.id, created_at=m.created_at, read_at=m.read_at))
            return ConversationDetail(summary=self._summary(viewer, conv), messages=items, user_email=conv.user.email)

    def send(self, user_id: int, conversation_id: int, body: str) -> ConversationDetail:
        body = self._clean_body(body)
        with session_scope() as s:
            sender = AuthService.require_active_user(s, user_id)
            conv = self._load(s, sender, conversation_id)
            self._rate_limit(s, sender, new_conversation=False)
            now = _now()
            conv.messages.append(Message(sender_id=sender.id, body=body, created_at=now))
            conv.last_message_at = now
            conv.status = ConversationStatus.OPEN  # a new message re-opens an archived conversation
            if sender.role == Role.ADMIN and sender.id != conv.user_id:
                # Answering means the admin has read everything the user wrote.
                for message in conv.messages:
                    if message.sender_id == conv.user_id and message.read_at is None:
                        message.read_at = now
                ActivityRepository(s).log("message.replied", sender.id, "conversation", conv.id, conv.subject)
        return self.get_conversation(user_id, conversation_id, mark_read=False)

    # --- user side --------------------------------------------------------------------------
    def my_conversations(self, user_id: int) -> list[ConversationSummary]:
        with session_scope() as s:
            user = AuthService.require_active_user(s, user_id)
            rows = s.scalars(
                select(Conversation)
                .options(selectinload(Conversation.messages), selectinload(Conversation.user))
                .where(Conversation.user_id == user.id)
                .order_by(Conversation.last_message_at.desc(), Conversation.id.desc())
            ).all()
            return [self._summary(user, c) for c in rows]

    def start_conversation(self, user_id: int, subject: str, body: str, target_user_id: int | None = None) -> int:
        """Open a conversation. Users write to the team; an administrator may open one with a user (`target_user_id`)."""
        subject = normalize_whitespace(subject or "")
        errors: dict[str, str] = {}
        if err := validate_length(subject, max_length=SUBJECT_MAX, min_length=SUBJECT_MIN):
            errors["subject"] = err
        try:
            body = self._clean_body(body)
        except ValidationError as exc:
            errors.update(exc.field_errors)
        if errors:
            raise ValidationError(errors)
        with session_scope() as s:
            sender = AuthService.require_active_user(s, user_id)
            if target_user_id is not None and target_user_id != sender.id:
                AuthService.require_admin(s, user_id)
                owner = s.get(User, target_user_id)
                if owner is None or not owner.is_active:
                    raise NotFoundError("errors.not_found")
            else:
                owner = sender
            self._rate_limit(s, sender, new_conversation=True)
            now = _now()
            conv = Conversation(user_id=owner.id, subject=subject, last_message_at=now)
            conv.messages.append(Message(sender_id=sender.id, body=body, created_at=now))
            s.add(conv)
            s.flush()
            ActivityRepository(s).log("message.started", sender.id, "conversation", conv.id, subject)
            return conv.id

    # --- administrator side ----------------------------------------------------------
    def admin_conversations(self, admin_id: int, status: str = "open", search: str = "", page: int = 1,
                            page_size: int = 20) -> ConversationPage:
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            stmt = (
                select(Conversation)
                .join(User, User.id == Conversation.user_id)
                .options(selectinload(Conversation.messages), selectinload(Conversation.user))
                .order_by(Conversation.last_message_at.desc(), Conversation.id.desc())
            )
            if status == "open":
                stmt = stmt.where(Conversation.status == ConversationStatus.OPEN)
            elif status == "archived":
                stmt = stmt.where(Conversation.status == ConversationStatus.ARCHIVED)
            elif status == "unread":
                unread = select(Message.id).where(Message.conversation_id == Conversation.id,
                                                  Message.sender_id == Conversation.user_id, Message.read_at.is_(None))
                stmt = stmt.where(unread.exists())
            for word in (search or "").strip().lower().split()[:5]:
                like = f"%{_escape_like(word)}%"
                stmt = stmt.where(or_(func.lower(Conversation.subject).like(like, escape="\\"),
                                      func.lower(User.full_name).like(like, escape="\\"),
                                      func.lower(User.email).like(like, escape="\\")))
            result = Repository(s).paginate(stmt, page, page_size)
            return ConversationPage(items=[self._summary(admin, c) for c in result.items], total=result.total,
                                    page=result.page, pages=result.pages)

    def set_archived(self, admin_id: int, conversation_id: int, archived: bool) -> None:
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            conv = self._load(s, admin, conversation_id)
            conv.status = ConversationStatus.ARCHIVED if archived else ConversationStatus.OPEN

    def mark_read(self, admin_id: int, conversation_id: int) -> None:
        self.get_conversation(admin_id, conversation_id, mark_read=True)


__all__ = ["ADMIN_FILTERS", "BODY_MAX", "MessageService", "SUBJECT_MAX", "SUBJECT_MIN"]
