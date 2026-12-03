"""Favorites, personal video lists and list sharing.

Only published videos can be saved; hidden or deleted videos disappear from
favorites and lists automatically (hidden ones are filtered out, deleted ones
cascade). A list is visible to others only when its privacy is "link" (anyone
with the unguessable share address) or "public" (also shown on the owner's
profile). Private lists are visible to the owner only.
"""

from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from config.settings import Settings
from core.enums import ListPrivacy, Role, VideoStatus
from core.exceptions import NotFoundError, ValidationError
from database.base import utcnow
from database.connection import session_scope
from models import Favorite, FavoriteList, FavoriteListItem, User, Video
from repositories.base import Repository
from services.auth_service import AuthService
from services.dto import ListChoice, ListDetail, ListSummary, PublicProfile, VideoPage, initials_for
from services.video_service import to_card
from utils.helpers import normalize_whitespace
from utils.security import generate_share_id
from utils.validators import validate_length

NAME_MIN, NAME_MAX = 2, 80
DESCRIPTION_MAX = 300
MAX_LISTS = 50
MAX_LIST_ITEMS = 200
SHARED_PRIVACY = (ListPrivacy.LINK, ListPrivacy.PUBLIC)


def _published_video(s: Session, video_id: int) -> Video:
    video = s.get(Video, video_id)
    if video is None or video.status != VideoStatus.PUBLISHED:
        raise NotFoundError("videos.not_found")
    return video


def _visible_items(lst: FavoriteList) -> list[Video]:
    return [item.video for item in lst.items if item.video.status == VideoStatus.PUBLISHED]


def _summary(lst: FavoriteList) -> ListSummary:
    videos = _visible_items(lst)
    return ListSummary(
        id=lst.id, name=lst.name, description=lst.description, privacy=lst.privacy.value, share_id=lst.share_id,
        video_count=len(videos), cover_url=to_card(videos[0]).thumbnail_url if videos else None, updated_at=lst.updated_at,
    )


class LibraryService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    # --- favorites -----------------------------------------------------------------
    def favorite_ids(self, user_id: int) -> set[int]:
        with session_scope() as s:
            return set(s.scalars(select(Favorite.video_id).where(Favorite.user_id == user_id)))

    def toggle_favorite(self, user_id: int, video_id: int) -> bool:
        """Add or remove a favorite; returns True when the video is now a favorite."""
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            existing = s.scalar(select(Favorite).where(Favorite.user_id == user_id, Favorite.video_id == video_id))
            if existing is not None:
                s.delete(existing)
                return False
            _published_video(s, video_id)
            s.add(Favorite(user_id=user_id, video_id=video_id))
            try:
                s.flush()
            except IntegrityError:  # a double click raced us; it is a favorite either way
                s.rollback()
            return True

    def favorites(self, user_id: int, page: int = 1, page_size: int | None = None) -> VideoPage:
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            stmt = (
                select(Video)
                .join(Favorite, Favorite.video_id == Video.id)
                .options(selectinload(Video.category))
                .where(Favorite.user_id == user_id, Video.status == VideoStatus.PUBLISHED)
                .order_by(Favorite.created_at.desc(), Favorite.id.desc())
            )
            result = Repository(s).paginate(stmt, page, page_size or self.settings.page_size)
            return VideoPage(items=[to_card(v) for v in result.items], total=result.total, page=result.page,
                             pages=result.pages, start=result.start, end=result.end)

    # --- lists ---------------------------------------------------------------------------
    def _owned(self, s: Session, user_id: int, list_id: int) -> FavoriteList:
        lst = s.scalar(
            select(FavoriteList)
            .options(selectinload(FavoriteList.items).selectinload(FavoriteListItem.video).selectinload(Video.category))
            .where(FavoriteList.id == list_id)
        )
        if lst is None or lst.user_id != user_id:  # someone else's list looks exactly like a missing one
            raise NotFoundError("lists.not_available")
        return lst

    def lists(self, user_id: int) -> list[ListSummary]:
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            rows = s.scalars(
                select(FavoriteList)
                .options(selectinload(FavoriteList.items).selectinload(FavoriteListItem.video))
                .where(FavoriteList.user_id == user_id)
                .order_by(FavoriteList.updated_at.desc(), FavoriteList.id.desc())
            ).all()
            return [_summary(lst) for lst in rows]

    def lists_for_video(self, user_id: int, video_id: int) -> list[ListChoice]:
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            rows = s.scalars(select(FavoriteList).where(FavoriteList.user_id == user_id).order_by(FavoriteList.name)).all()
            holding = set(s.scalars(
                select(FavoriteListItem.list_id).join(FavoriteList).where(FavoriteList.user_id == user_id,
                                                                         FavoriteListItem.video_id == video_id)
            ))
            return [ListChoice(id=lst.id, name=lst.name, contains=lst.id in holding) for lst in rows]

    def _clean(self, name: str, description: str | None, privacy: str) -> tuple[str, str | None, ListPrivacy]:
        name = normalize_whitespace(name or "")
        description = (description or "").strip()
        errors: dict[str, str] = {}
        if err := validate_length(name, max_length=NAME_MAX, min_length=NAME_MIN):
            errors["name"] = err
        if err := validate_length(description, max_length=DESCRIPTION_MAX, required=False):
            errors["description"] = err
        if errors:
            raise ValidationError(errors)
        try:
            level = ListPrivacy(privacy)
        except ValueError:
            level = ListPrivacy.PRIVATE
        return name, description or None, level

    def _name_taken(self, s: Session, user_id: int, name: str, exclude_id: int | None = None) -> bool:
        stmt = select(FavoriteList.id).where(FavoriteList.user_id == user_id, func.lower(FavoriteList.name) == name.lower())
        if exclude_id is not None:
            stmt = stmt.where(FavoriteList.id != exclude_id)
        return s.scalar(stmt) is not None

    def create_list(self, user_id: int, name: str, description: str | None = None, privacy: str = "private") -> ListSummary:
        name, description, level = self._clean(name, description, privacy)
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            if s.scalar(select(func.count()).select_from(FavoriteList).where(FavoriteList.user_id == user_id)) >= MAX_LISTS:
                raise ValidationError({"name": "lists.too_many"})
            if self._name_taken(s, user_id, name):
                raise ValidationError({"name": "lists.name_taken"})
            lst = FavoriteList(user_id=user_id, name=name, description=description, privacy=level, share_id=generate_share_id())
            s.add(lst)
            s.flush()
            s.refresh(lst, ["items"])
            return _summary(lst)

    def update_list(self, user_id: int, list_id: int, name: str, description: str | None, privacy: str) -> ListSummary:
        name, description, level = self._clean(name, description, privacy)
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            lst = self._owned(s, user_id, list_id)
            if self._name_taken(s, user_id, name, exclude_id=lst.id):
                raise ValidationError({"name": "lists.name_taken"})
            lst.name, lst.description, lst.privacy = name, description, level
            s.flush()
            return _summary(lst)

    def reset_share_link(self, user_id: int, list_id: int) -> ListSummary:
        """New share address; the old one stops working."""
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            lst = self._owned(s, user_id, list_id)
            lst.share_id = generate_share_id()
            s.flush()
            return _summary(lst)

    def delete_list(self, user_id: int, list_id: int) -> None:
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            s.delete(self._owned(s, user_id, list_id))

    def get_list(self, user_id: int, list_id: int) -> ListDetail:
        with session_scope() as s:
            owner = AuthService.require_active_user(s, user_id)
            lst = self._owned(s, user_id, list_id)
            return ListDetail(summary=_summary(lst), items=[to_card(v) for v in _visible_items(lst)],
                              owner_id=owner.id, owner_name=owner.full_name, is_owner=True)

    def add_to_list(self, user_id: int, list_id: int, video_id: int) -> bool:
        """Returns False when the video was already on the list."""
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            lst = self._owned(s, user_id, list_id)
            if any(item.video_id == video_id for item in lst.items):
                return False
            _published_video(s, video_id)
            if len(lst.items) >= MAX_LIST_ITEMS:
                raise ValidationError({"list": "lists.full"})
            position = max((item.position for item in lst.items), default=-1) + 1
            lst.items.append(FavoriteListItem(video_id=video_id, position=position))
            lst.updated_at = utcnow()
            return True

    def remove_from_list(self, user_id: int, list_id: int, video_id: int) -> None:
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            lst = self._owned(s, user_id, list_id)
            for item in list(lst.items):
                if item.video_id == video_id:
                    lst.items.remove(item)
            lst.updated_at = utcnow()

    def move_item(self, user_id: int, list_id: int, video_id: int, step: int) -> None:
        """Move a video one place earlier (step=-1) or later (step=1) among the visible videos."""
        with session_scope() as s:
            AuthService.require_active_user(s, user_id)
            lst = self._owned(s, user_id, list_id)
            items = [i for i in lst.items if i.video.status == VideoStatus.PUBLISHED]
            index = next((i for i, item in enumerate(items) if item.video_id == video_id), None)
            if index is None:
                raise NotFoundError("videos.not_found")
            target = index + (1 if step > 0 else -1)
            if 0 <= target < len(items):
                items[index], items[target] = items[target], items[index]
                hidden = [i for i in lst.items if i.video.status != VideoStatus.PUBLISHED]
                for position, item in enumerate(items + hidden):
                    item.position = position

    # --- sharing ------------------------------------------------------------------------
    def shared_list(self, share_id: str, viewer_id: int | None = None) -> ListDetail:
        with session_scope() as s:
            lst = s.scalar(
                select(FavoriteList)
                .options(selectinload(FavoriteList.items).selectinload(FavoriteListItem.video).selectinload(Video.category),
                         selectinload(FavoriteList.user))
                .where(FavoriteList.share_id == (share_id or "")[:32])
            )
            is_owner = lst is not None and viewer_id is not None and lst.user_id == viewer_id
            if lst is None or not lst.user.is_active or (lst.privacy not in SHARED_PRIVACY and not is_owner):
                raise NotFoundError("lists.not_available")
            return ListDetail(summary=_summary(lst), items=[to_card(v) for v in _visible_items(lst)],
                              owner_id=lst.user_id, owner_name=lst.user.full_name, is_owner=is_owner)

    def public_profile(self, user_id: int) -> PublicProfile:
        with session_scope() as s:
            user = s.get(User, user_id)
            if user is None or not user.is_active:
                raise NotFoundError("profile.not_found")
            rows = s.scalars(
                select(FavoriteList)
                .options(selectinload(FavoriteList.items).selectinload(FavoriteListItem.video))
                .where(FavoriteList.user_id == user.id, FavoriteList.privacy == ListPrivacy.PUBLIC)
                .order_by(FavoriteList.updated_at.desc())
            ).all()
            return PublicProfile(
                id=user.id, full_name=user.full_name, initials=initials_for(user.full_name, user.email), bio=user.bio,
                avatar_path=user.avatar_path, member_since=user.created_at, is_admin=user.role == Role.ADMIN,
                lists=[_summary(lst) for lst in rows],
            )


__all__ = ["LibraryService", "MAX_LISTS", "MAX_LIST_ITEMS"]
