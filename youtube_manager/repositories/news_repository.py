"""News queries."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import Select, func, select
from sqlalchemy.orm import joinedload, selectinload

from core.enums import NewsStatus
from models import News
from repositories.base import Repository, match_all_words
from utils.helpers import slugify


def _now() -> datetime:
    return datetime.now(timezone.utc)


class NewsRepository(Repository[News]):
    model = News

    def live_query(self, search: str = "", now: datetime | None = None) -> Select:
        now = now or _now()
        stmt = (
            select(News)
            .options(joinedload(News.author))
            .where(News.status.in_([NewsStatus.PUBLISHED, NewsStatus.SCHEDULED]), News.publish_at <= now)
            .order_by(News.publish_at.desc(), News.id.desc())
        )
        return match_all_words(stmt, News.search_text, search)

    def admin_query(self, search: str = "", status: str = "all") -> Select:
        stmt = select(News).options(joinedload(News.author)).order_by(News.updated_at.desc(), News.id.desc())
        if status in {s.value for s in NewsStatus}:
            stmt = stmt.where(News.status == NewsStatus(status))
        return match_all_words(stmt, News.search_text, search)

    def by_slug(self, slug: str) -> News | None:
        stmt = select(News).options(joinedload(News.author), selectinload(News.images)).where(News.slug == slug)
        return self.session.scalar(stmt)

    def unique_slug(self, title: str, exclude_id: int | None = None) -> str:
        base = slugify(title, max_length=200)
        candidate, n = base, 2
        while True:
            stmt = select(News.id).where(News.slug == candidate)
            if exclude_id is not None:
                stmt = stmt.where(News.id != exclude_id)
            if self.session.scalar(stmt) is None:
                return candidate
            candidate, n = f"{base}-{n}", n + 1

    def count_live(self, now: datetime | None = None) -> int:
        now = now or _now()
        stmt = select(func.count(News.id)).where(
            News.status.in_([NewsStatus.PUBLISHED, NewsStatus.SCHEDULED]), News.publish_at <= now
        )
        return self.session.scalar(stmt) or 0
