"""News: public reading and administrator management (drafts, scheduling, images).

An article is visible to the public when its status is "published" or
"scheduled" and `publish_at` has passed, so scheduled articles go live on time
without a background job.
"""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from config.settings import Settings
from core.enums import NewsStatus
from core.exceptions import NotFoundError, ValidationError
from database.connection import session_scope
from models import News, NewsImage
from repositories.activity_repository import ActivityRepository
from repositories.news_repository import NewsRepository
from services.auth_service import AuthService
from services.dto import (
    AdminNewsPage,
    AdminNewsRow,
    NewsCard,
    NewsDetail,
    NewsEditData,
    NewsImageItem,
    NewsInput,
    NewsPage,
)
from services.media_service import MediaService
from utils.helpers import normalize_whitespace
from utils.validators import extract_youtube_id, validate_length

TITLE_MIN, TITLE_MAX = 3, 200
EXCERPT_MAX = 400
BODY_MAX = 20_000
CAPTION_MAX = 200
MAX_GALLERY_IMAGES = 20
STATUS_FILTERS = ("all", *(s.value for s in NewsStatus))


def _now() -> datetime:
    return datetime.now(timezone.utc)


def is_live(news: News, now: datetime | None = None) -> bool:
    now = now or _now()
    return news.status in (NewsStatus.PUBLISHED, NewsStatus.SCHEDULED) and news.publish_at is not None and news.publish_at <= now


def to_card(news: News) -> NewsCard:
    return NewsCard(
        id=news.id,
        slug=news.slug,
        title=news.title,
        excerpt=news.excerpt,
        cover_image=news.cover_image_path,
        published_at=news.publish_at,
        author_name=news.author.full_name if news.author else "",
        is_featured=news.is_featured,
    )


def _images(news: News) -> list[NewsImageItem]:
    return [NewsImageItem(id=i.id, path=i.file_path, caption=i.caption) for i in news.images]


class NewsService:
    def __init__(self, settings: Settings, media: MediaService) -> None:
        self.settings = settings
        self.media = media

    # --- public ------------------------------------------------------------------------
    def list_published(self, search: str = "", page: int = 1, page_size: int | None = None) -> NewsPage:
        search = (search or "").strip()[:100]
        with session_scope() as s:
            repo = NewsRepository(s)
            result = repo.paginate(repo.live_query(search), page, page_size or self.settings.page_size)
            return NewsPage(items=[to_card(n) for n in result.items], total=result.total, page=result.page, pages=result.pages)

    def latest(self, limit: int = 3) -> list[NewsCard]:
        with session_scope() as s:
            stmt = NewsRepository(s).live_query().limit(limit)
            return [to_card(n) for n in s.scalars(stmt).unique()]

    def get_published(self, slug: str) -> NewsDetail:
        with session_scope() as s:
            news = NewsRepository(s).by_slug(slug or "")
            if news is None or not is_live(news):
                raise NotFoundError("news.not_found")
            return NewsDetail(card=to_card(news), body=news.body, embed_youtube_id=news.embed_youtube_id, images=_images(news))

    # --- administration -------------------------------------------------------------------
    def admin_list(self, user_id: int, search: str = "", status: str = "all", page: int = 1, page_size: int = 20) -> AdminNewsPage:
        with session_scope() as s:
            AuthService.require_admin(s, user_id)
            repo = NewsRepository(s)
            result = repo.paginate(repo.admin_query((search or "").strip()[:100], status), page, page_size)
            now = _now()
            rows = [
                AdminNewsRow(
                    id=n.id, slug=n.slug, title=n.title, status=n.status.value, publish_at=n.publish_at, updated_at=n.updated_at,
                    author_name=n.author.full_name if n.author else "", is_featured=n.is_featured, is_live=is_live(n, now),
                )
                for n in result.items
            ]
            return AdminNewsPage(items=rows, total=result.total, page=result.page, pages=result.pages)

    def get_for_edit(self, user_id: int, news_id: int) -> NewsEditData:
        with session_scope() as s:
            AuthService.require_admin(s, user_id)
            news = self._load(s, news_id)
            return NewsEditData(
                id=news.id, slug=news.slug, title=news.title, excerpt=news.excerpt or "", body=news.body,
                cover_image=news.cover_image_path,
                embed_url=f"https://www.youtube.com/watch?v={news.embed_youtube_id}" if news.embed_youtube_id else "",
                status=news.status.value, publish_at=news.publish_at, is_featured=news.is_featured, images=_images(news),
                is_live=is_live(news),
            )

    def _load(self, s: Session, news_id: int) -> News:
        news = s.scalar(select(News).options(selectinload(News.images)).where(News.id == news_id))
        if news is None:
            raise NotFoundError("news.not_found")
        return news

    def _validate(self, data: NewsInput, now: datetime) -> tuple[dict, dict[str, str]]:
        from i18n.formatting import parse_datetime_input

        errors: dict[str, str] = {}
        title = normalize_whitespace(data.title or "")
        excerpt = normalize_whitespace(data.excerpt or "")
        body = (data.body or "").strip()
        if err := validate_length(title, max_length=TITLE_MAX, min_length=TITLE_MIN):
            errors["title"] = err
        if err := validate_length(excerpt, max_length=EXCERPT_MAX, required=False):
            errors["excerpt"] = err
        if err := validate_length(body, max_length=BODY_MAX):
            errors["body"] = err
        embed_id = None
        if (data.embed_url or "").strip():
            embed_id = extract_youtube_id(data.embed_url)
            if embed_id is None:
                errors["embed_url"] = "validation.youtube_url"
        try:
            status = NewsStatus(data.status)
        except ValueError:
            status = NewsStatus.DRAFT
        publish_at = None
        if status == NewsStatus.SCHEDULED:
            if not (data.publish_at_text or "").strip():
                errors["publish_at"] = "validation.required"
            else:
                publish_at = parse_datetime_input(data.publish_at_text)
                if publish_at is None:
                    errors["publish_at"] = "validation.datetime"
                elif publish_at <= now:
                    errors["publish_at"] = "admin.news.schedule_past"
        clean = {"title": title, "excerpt": excerpt or None, "body": body, "embed_youtube_id": embed_id,
                 "status": status, "publish_at": publish_at, "is_featured": bool(data.is_featured)}
        return clean, errors

    def save(self, user_id: int, news_id: int | None, data: NewsInput) -> NewsEditData:
        now = _now()
        clean, errors = self._validate(data, now)
        if errors:
            raise ValidationError(errors)
        with session_scope() as s:
            admin = AuthService.require_admin(s, user_id)
            repo = NewsRepository(s)
            if news_id is None:
                news = News(author_id=admin.id, body="", title=clean["title"], slug=repo.unique_slug(clean["title"]))
                s.add(news)
                was_live = False
            else:
                news = self._load(s, news_id)
                was_live = is_live(news, now)
                # The address stays stable once an article has been public.
                if not was_live and news.publish_at is None and clean["title"] != news.title:
                    news.slug = repo.unique_slug(clean["title"], exclude_id=news.id)

            status = clean["status"]
            if status == NewsStatus.PUBLISHED:
                publish_at = news.publish_at if was_live and news.publish_at else now
            elif status == NewsStatus.SCHEDULED:
                publish_at = clean["publish_at"]
            else:
                publish_at = None
            news.title = clean["title"]
            news.excerpt = clean["excerpt"]
            news.body = clean["body"]
            news.embed_youtube_id = clean["embed_youtube_id"]
            news.is_featured = clean["is_featured"]
            news.status = status
            news.publish_at = publish_at
            s.flush()

            action = "news.created" if news_id is None else "news.updated"
            if status == NewsStatus.PUBLISHED and not was_live:
                action = "news.published"
            elif status == NewsStatus.SCHEDULED:
                action = "news.scheduled"
            ActivityRepository(s).log(action, admin.id, "news", news.id, news.title)
            saved_id = news.id
        return self.get_for_edit(user_id, saved_id)

    def delete(self, user_id: int, news_id: int) -> None:
        with session_scope() as s:
            admin = AuthService.require_admin(s, user_id)
            news = self._load(s, news_id)
            files = [news.cover_image_path, *(i.file_path for i in news.images)]
            ActivityRepository(s).log("news.deleted", admin.id, "news", news.id, news.title)
            s.delete(news)
        for path in files:  # only after the transaction committed
            self.media.delete(path)

    # --- images ----------------------------------------------------------------------------
    def set_cover(self, user_id: int, news_id: int, data: bytes | None) -> NewsEditData:
        with session_scope() as s:
            AuthService.require_admin(s, user_id)
            self._load(s, news_id)
        path = self.media.save_image(data, field="cover")
        old = None
        try:
            with session_scope() as s:
                news = self._load(s, news_id)
                old, news.cover_image_path = news.cover_image_path, path
        except Exception:
            self.media.delete(path)
            raise
        self.media.delete(old)
        return self.get_for_edit(user_id, news_id)

    def remove_cover(self, user_id: int, news_id: int) -> NewsEditData:
        with session_scope() as s:
            AuthService.require_admin(s, user_id)
            news = self._load(s, news_id)
            old, news.cover_image_path = news.cover_image_path, None
        self.media.delete(old)
        return self.get_for_edit(user_id, news_id)

    def add_images(self, user_id: int, news_id: int, files: list[bytes]) -> NewsEditData:
        with session_scope() as s:
            AuthService.require_admin(s, user_id)
            existing = len(self._load(s, news_id).images)
        if existing + len(files) > MAX_GALLERY_IMAGES:
            raise ValidationError({"gallery": "admin.news.gallery_limit"})
        saved: list[str] = []
        try:
            for data in files:
                saved.append(self.media.save_image(data, field="gallery"))
            with session_scope() as s:
                news = self._load(s, news_id)
                start = max((i.sort_order for i in news.images), default=-1) + 1
                for offset, path in enumerate(saved):
                    news.images.append(NewsImage(file_path=path, sort_order=start + offset))
        except Exception:
            for path in saved:
                self.media.delete(path)
            raise
        return self.get_for_edit(user_id, news_id)

    def _image(self, s: Session, image_id: int) -> NewsImage:
        image = s.get(NewsImage, image_id)
        if image is None:
            raise NotFoundError()
        return image

    def update_caption(self, user_id: int, image_id: int, caption: str) -> None:
        caption = normalize_whitespace(caption or "")
        if err := validate_length(caption, max_length=CAPTION_MAX, required=False):
            raise ValidationError({"caption": err})
        with session_scope() as s:
            AuthService.require_admin(s, user_id)
            self._image(s, image_id).caption = caption or None

    def remove_image(self, user_id: int, image_id: int) -> NewsEditData:
        with session_scope() as s:
            AuthService.require_admin(s, user_id)
            image = self._image(s, image_id)
            news_id, path = image.news_id, image.file_path
            s.delete(image)
        self.media.delete(path)
        return self.get_for_edit(user_id, news_id)

    def move_image(self, user_id: int, image_id: int, step: int) -> NewsEditData:
        """Move a gallery image one place earlier (step=-1) or later (step=1)."""
        with session_scope() as s:
            AuthService.require_admin(s, user_id)
            image = self._image(s, image_id)
            images = list(self._load(s, image.news_id).images)
            index = next(i for i, item in enumerate(images) if item.id == image_id)
            target = index + (1 if step > 0 else -1)
            if 0 <= target < len(images):
                images[index], images[target] = images[target], images[index]
                for order, item in enumerate(images):
                    item.sort_order = order
            news_id = image.news_id
        return self.get_for_edit(user_id, news_id)


__all__ = ["STATUS_FILTERS", "NewsService", "is_live"]
