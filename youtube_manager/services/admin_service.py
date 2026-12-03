"""Administrator tools: dashboard, video catalogue, categories, users and contact requests.

Every method re-checks that the acting account is an active administrator.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import func, or_, select
from sqlalchemy.orm import selectinload

from config.settings import Settings
from core.enums import ContactStatus, NewsStatus, Role, VideoSource, VideoStatus
from core.exceptions import ConflictError, NotFoundError, ValidationError
from core.logger import get_logger
from database.connection import session_scope
from models import ActivityLog, Category, ContactSubmission, News, User, Video
from repositories.activity_repository import ActivityRepository
from repositories.base import Repository, _escape_like
from repositories.user_repository import SessionRepository, UserRepository
from repositories.video_repository import CategoryRepository, VideoRepository
from services.auth_service import AuthService
from services.dto import (
    ActivityItem,
    AdminUserPage,
    AdminUserRow,
    AdminVideoPage,
    AdminVideoRow,
    CategoryRow,
    ContactPage,
    ContactRow,
    DashboardData,
    VideoInput,
    default_thumbnail,
)
from services.message_service import MessageService
from services.youtube_service import YouTubeService
from utils.helpers import normalize_whitespace, slugify
from utils.validators import extract_youtube_id, validate_length

log = get_logger("admin")
VIDEO_TITLE_MAX = 200
VIDEO_DESCRIPTION_MAX = 10_000
CATEGORY_MIN, CATEGORY_MAX = 2, 60
VIDEO_STATUS_FILTERS = ("all", *(s.value for s in VideoStatus))
CONTACT_FILTERS = ("open", "all", *(s.value for s in ContactStatus))
USER_FILTERS = ("all", "admin", "user", "inactive")


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _like(word: str) -> str:
    return f"%{_escape_like(word)}%"


class AdminService:
    def __init__(self, settings: Settings, youtube: YouTubeService, messages: MessageService) -> None:
        self.settings = settings
        self.youtube = youtube
        self.messages = messages

    # --- dashboard ---------------------------------------------------------------
    def dashboard(self, admin_id: int) -> DashboardData:
        now = _now()
        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            users = UserRepository(s)
            videos = s.scalar(select(func.count()).select_from(Video).where(Video.status == VideoStatus.PUBLISHED)) or 0
            news = s.scalar(select(func.count()).select_from(News).where(
                News.status.in_([NewsStatus.PUBLISHED, NewsStatus.SCHEDULED]), News.publish_at <= now)) or 0
            new_contacts = s.scalar(select(func.count()).select_from(ContactSubmission)
                                    .where(ContactSubmission.status == ContactStatus.NEW)) or 0
            recent = s.scalars(select(ActivityLog).options(selectinload(ActivityLog.user))
                               .order_by(ActivityLog.created_at.desc(), ActivityLog.id.desc()).limit(12)).all()
            activity = [ActivityItem(action=a.action, actor_name=a.user.full_name if a.user else None, summary=a.summary,
                                     created_at=a.created_at) for a in recent]
            data = dict(users=users.count(), users_week=users.count_since(now - timedelta(days=7)), videos=videos, news=news,
                        new_contacts=new_contacts, activity=activity)
        return DashboardData(unread_messages=self.messages.unread_count(admin_id), channel=self.youtube.channel_info(), **data)

    def new_contacts_count(self, admin_id: int) -> int:
        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            return s.scalar(select(func.count()).select_from(ContactSubmission)
                            .where(ContactSubmission.status == ContactStatus.NEW)) or 0

    # --- videos -----------------------------------------------------------------------
    @staticmethod
    def _video_row(v: Video) -> AdminVideoRow:
        return AdminVideoRow(
            id=v.id, youtube_id=v.youtube_id, title=v.title, thumbnail_url=v.thumbnail_url or default_thumbnail(v.youtube_id),
            status=v.status.value, category_id=v.category_id, category_name=v.category.name if v.category else None,
            is_featured=v.is_featured, source=v.source.value, view_count=v.view_count, published_at=v.published_at,
        )

    def videos(self, admin_id: int, search: str = "", status: str = "all", category_id: int | None = None,
               page: int = 1, page_size: int = 20) -> AdminVideoPage:
        from repositories.base import match_all_words

        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            stmt = select(Video).options(selectinload(Video.category)).order_by(
                Video.published_at.desc().nulls_last(), Video.id.desc())
            if status in {v.value for v in VideoStatus}:
                stmt = stmt.where(Video.status == VideoStatus(status))
            if category_id == 0:
                stmt = stmt.where(Video.category_id.is_(None))
            elif category_id:
                stmt = stmt.where(Video.category_id == category_id)
            stmt = match_all_words(stmt, Video.search_text, search or "")
            result = Repository(s).paginate(stmt, page, page_size)
            return AdminVideoPage(items=[self._video_row(v) for v in result.items], total=result.total, page=result.page,
                                  pages=result.pages)

    def get_video(self, admin_id: int, video_id: int) -> tuple[AdminVideoRow, str]:
        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            video = s.get(Video, video_id)
            if video is None:
                raise NotFoundError("videos.not_found")
            return self._video_row(video), video.description or ""

    def fetch_video_metadata(self, admin_id: int, url: str) -> dict:
        """Title, description etc. from YouTube for the add-video form."""
        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
        youtube_id = extract_youtube_id(url)
        if youtube_id is None:
            raise ValidationError({"url": "validation.youtube_url"})
        data = self.youtube.video_metadata(youtube_id)
        return {"youtube_id": youtube_id, "title": data.title, "description": data.description or ""}

    def _validate_video(self, data: VideoInput) -> tuple[dict, dict[str, str]]:
        errors: dict[str, str] = {}
        title = normalize_whitespace(data.title or "")
        description = (data.description or "").strip()
        if err := validate_length(title, max_length=VIDEO_TITLE_MAX):
            errors["title"] = err
        if err := validate_length(description, max_length=VIDEO_DESCRIPTION_MAX, required=False):
            errors["description"] = err
        try:
            status = VideoStatus(data.status)
        except ValueError:
            status = VideoStatus.PUBLISHED
        return {"title": title, "description": description or None, "status": status,
                "is_featured": bool(data.is_featured), "category_id": data.category_id or None}, errors

    def save_video(self, admin_id: int, video_id: int | None, data: VideoInput) -> AdminVideoRow:
        clean, errors = self._validate_video(data)
        youtube_id = None
        if video_id is None:
            youtube_id = extract_youtube_id(data.url)
            if youtube_id is None:
                errors["url"] = "validation.youtube_url" if (data.url or "").strip() else "validation.required"
        if errors:
            raise ValidationError(errors)
        extra = None
        if youtube_id is not None:
            try:  # statistics and duration when YouTube is reachable; the form data always wins
                extra = self.youtube.video_metadata(youtube_id)
            except Exception:  # noqa: BLE001
                log.info("No YouTube metadata for %s; saving manual data", youtube_id)
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            if clean["category_id"] is not None and s.get(Category, clean["category_id"]) is None:
                raise ValidationError({"category": "errors.not_found"})
            repo = VideoRepository(s)
            if video_id is None:
                if repo.by_youtube_id(youtube_id) is not None:
                    raise ValidationError({"url": "admin.videos.exists"})
                video = Video(youtube_id=youtube_id, source=VideoSource.MANUAL,
                              thumbnail_url=(extra.thumbnail_url if extra else None) or default_thumbnail(youtube_id))
                if extra:
                    video.published_at = extra.published_at
                    video.duration_seconds = extra.duration_seconds
                    video.view_count = extra.view_count
                    video.like_count = extra.like_count
                    video.synced_at = _now()
                s.add(video)
                action = "video.created"
            else:
                video = s.get(Video, video_id)
                if video is None:
                    raise NotFoundError("videos.not_found")
                action = "video.updated"
            video.title = clean["title"]
            video.description = clean["description"]
            video.status = clean["status"]
            video.is_featured = clean["is_featured"]
            video.category_id = clean["category_id"]
            s.flush()
            s.refresh(video, ["category"])
            ActivityRepository(s).log(action, admin.id, "video", video.id, video.title)
            return self._video_row(video)

    def delete_video(self, admin_id: int, video_id: int) -> None:
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            video = s.get(Video, video_id)
            if video is None:
                raise NotFoundError("videos.not_found")
            ActivityRepository(s).log("video.deleted", admin.id, "video", video.id, video.title)
            s.delete(video)

    # --- categories ---------------------------------------------------------------------
    def categories(self, admin_id: int) -> list[CategoryRow]:
        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            counts = dict(s.execute(select(Video.category_id, func.count()).group_by(Video.category_id)).all())
            return [CategoryRow(id=c.id, name=c.name, slug=c.slug, video_count=counts.get(c.id, 0))
                    for c in CategoryRepository(s).ordered()]

    def save_category(self, admin_id: int, category_id: int | None, name: str) -> CategoryRow:
        name = normalize_whitespace(name or "")
        if err := validate_length(name, max_length=CATEGORY_MAX, min_length=CATEGORY_MIN):
            raise ValidationError({"name": err})
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            slug = slugify(name, 70)
            clash = s.scalar(select(Category).where(or_(func.lower(Category.name) == name.lower(), Category.slug == slug)))
            if clash is not None and clash.id != category_id:
                raise ValidationError({"name": "admin.categories.exists"})
            if category_id is None:
                order = (s.scalar(select(func.max(Category.sort_order))) or 0) + 1
                category = Category(name=name, slug=slug, sort_order=order)
                s.add(category)
            else:
                category = s.get(Category, category_id)
                if category is None:
                    raise NotFoundError()
                category.name, category.slug = name, slug
            s.flush()
            ActivityRepository(s).log("category.saved", admin.id, "category", category.id, name)
            count = s.scalar(select(func.count()).select_from(Video).where(Video.category_id == category.id)) or 0
            return CategoryRow(id=category.id, name=category.name, slug=category.slug, video_count=count)

    def delete_category(self, admin_id: int, category_id: int) -> None:
        """Videos of a deleted category stay, without a category."""
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            category = s.get(Category, category_id)
            if category is None:
                raise NotFoundError()
            for video in s.scalars(select(Video).where(Video.category_id == category.id)):
                video.category_id = None
            ActivityRepository(s).log("category.deleted", admin.id, "category", category.id, category.name)
            s.delete(category)

    # --- users -------------------------------------------------------------------------------
    @staticmethod
    def _user_row(u: User) -> AdminUserRow:
        return AdminUserRow(id=u.id, full_name=u.full_name, email=u.email, role=u.role.value, is_active=u.is_active,
                            created_at=u.created_at, last_login_at=u.last_login_at, google_linked=bool(u.google_sub))

    def users(self, admin_id: int, search: str = "", role: str = "all", page: int = 1, page_size: int = 20) -> AdminUserPage:
        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            stmt = select(User).order_by(User.created_at.desc(), User.id.desc())
            if role in ("admin", "user"):
                stmt = stmt.where(User.role == Role(role))
            elif role == "inactive":
                stmt = stmt.where(User.is_active.is_(False))
            for word in (search or "").strip().lower().split()[:5]:
                stmt = stmt.where(or_(func.lower(User.full_name).like(_like(word), escape="\\"),
                                      func.lower(User.email).like(_like(word), escape="\\")))
            result = Repository(s).paginate(stmt, page, page_size)
            return AdminUserPage(items=[self._user_row(u) for u in result.items], total=result.total, page=result.page,
                                 pages=result.pages)

    def _target(self, s, admin: User, user_id: int) -> User:  # noqa: ANN001
        if user_id == admin.id:
            raise ValidationError(message_key="admin.users.cannot_self")
        user = s.get(User, user_id)
        if user is None:
            raise NotFoundError()
        return user

    @staticmethod
    def _would_remove_last_admin(s, user: User) -> bool:  # noqa: ANN001
        return user.role == Role.ADMIN and user.is_active and UserRepository(s).count_active_admins() <= 1

    def set_role(self, admin_id: int, user_id: int, role: str) -> AdminUserRow:
        try:
            new_role = Role(role)
        except ValueError as exc:
            raise ValidationError({"role": "errors.validation"}) from exc
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            user = self._target(s, admin, user_id)
            if new_role != Role.ADMIN and self._would_remove_last_admin(s, user):
                raise ValidationError(message_key="admin.users.last_admin")
            user.role = new_role
            ActivityRepository(s).log("user.role_changed", admin.id, "user", user.id, f"{user.full_name}: {new_role.value}")
            return self._user_row(user)

    def set_active(self, admin_id: int, user_id: int, active: bool) -> AdminUserRow:
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            user = self._target(s, admin, user_id)
            if not active and self._would_remove_last_admin(s, user):
                raise ValidationError(message_key="admin.users.last_admin")
            user.is_active = active
            if not active:  # signs the account out everywhere
                SessionRepository(s).revoke_all_for_user(user.id, _now())
            ActivityRepository(s).log("user.activated" if active else "user.deactivated", admin.id, "user", user.id,
                                      user.full_name)
            return self._user_row(user)

    def delete_user(self, admin_id: int, user_id: int) -> None:
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            user = self._target(s, admin, user_id)
            if self._would_remove_last_admin(s, user):
                raise ValidationError(message_key="admin.users.last_admin")
            if s.scalar(select(func.count()).select_from(News).where(News.author_id == user.id)):
                raise ConflictError("admin.users.has_news")
            ActivityRepository(s).log("user.deleted", admin.id, "user", None, user.full_name)
            s.delete(user)

    # --- contact requests -------------------------------------------------------------------
    @staticmethod
    def _contact_row(c: ContactSubmission) -> ContactRow:
        return ContactRow(id=c.id, name=c.name, email=c.email, subject=c.subject, message=c.message, status=c.status.value,
                          created_at=c.created_at, user_id=c.user_id, handled_by=c.handled_by.full_name if c.handled_by else None)

    def contacts(self, admin_id: int, status: str = "open", search: str = "", page: int = 1, page_size: int = 20) -> ContactPage:
        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            stmt = select(ContactSubmission).options(selectinload(ContactSubmission.handled_by)).order_by(
                ContactSubmission.created_at.desc(), ContactSubmission.id.desc())
            if status == "open":
                stmt = stmt.where(ContactSubmission.status.in_([ContactStatus.NEW, ContactStatus.READ]))
            elif status in {c.value for c in ContactStatus}:
                stmt = stmt.where(ContactSubmission.status == ContactStatus(status))
            for word in (search or "").strip().lower().split()[:5]:
                like = _like(word)
                stmt = stmt.where(or_(func.lower(ContactSubmission.name).like(like, escape="\\"),
                                      func.lower(ContactSubmission.email).like(like, escape="\\"),
                                      func.lower(ContactSubmission.subject).like(like, escape="\\")))
            result = Repository(s).paginate(stmt, page, page_size)
            return ContactPage(items=[self._contact_row(c) for c in result.items], total=result.total, page=result.page,
                               pages=result.pages)

    def set_contact_status(self, admin_id: int, contact_id: int, status: str) -> ContactRow:
        try:
            new_status = ContactStatus(status)
        except ValueError as exc:
            raise ValidationError({"status": "errors.validation"}) from exc
        with session_scope() as s:
            admin = AuthService.require_admin(s, admin_id)
            contact = s.get(ContactSubmission, contact_id)
            if contact is None:
                raise NotFoundError()
            contact.status = new_status
            contact.handled_by_id = admin.id
            s.flush()
            s.refresh(contact, ["handled_by"])
            if new_status == ContactStatus.ANSWERED:
                ActivityRepository(s).log("contact.answered", admin.id, "contact", contact.id, contact.subject)
            return self._contact_row(contact)

    def open_contact(self, admin_id: int, contact_id: int) -> ContactRow:
        """Mark a new request as read when an administrator opens it."""
        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            contact = s.get(ContactSubmission, contact_id)
            if contact is None:
                raise NotFoundError()
            if contact.status == ContactStatus.NEW:
                contact.status = ContactStatus.READ
                contact.handled_by_id = admin_id
            s.flush()
            s.refresh(contact, ["handled_by"])
            return self._contact_row(contact)


__all__ = ["AdminService", "CONTACT_FILTERS", "USER_FILTERS", "VIDEO_STATUS_FILTERS"]
