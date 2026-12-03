"""Video and category queries."""

from __future__ import annotations

from collections.abc import Sequence

from sqlalchemy import Select, func, select
from sqlalchemy.orm import joinedload

from core.enums import VideoSort, VideoStatus
from models import Category, Video, YoutubeChannel
from repositories.base import Page, Repository
from utils.helpers import fold_for_search


def _escape_like(term: str) -> str:
    return term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


class VideoRepository(Repository[Video]):
    model = Video

    def by_youtube_id(self, youtube_id: str) -> Video | None:
        return self.session.scalar(select(Video).options(joinedload(Video.category)).where(Video.youtube_id == youtube_id))

    def by_youtube_ids(self, youtube_ids: Sequence[str]) -> dict[str, Video]:
        if not youtube_ids:
            return {}
        rows = self.session.scalars(select(Video).where(Video.youtube_id.in_(list(youtube_ids)))).all()
        return {v.youtube_id: v for v in rows}

    # --- public listing -------------------------------------------------------
    def published_query(self, search: str = "", category_slug: str | None = None, sort: VideoSort = VideoSort.NEWEST) -> Select:
        stmt = select(Video).options(joinedload(Video.category)).where(Video.status == VideoStatus.PUBLISHED)
        for word in fold_for_search(search).split()[:8]:
            stmt = stmt.where(Video.search_text.like(f"%{_escape_like(word)}%", escape="\\"))
        if category_slug:
            stmt = stmt.join(Category, Video.category_id == Category.id).where(Category.slug == category_slug)
        published = func.coalesce(Video.published_at, Video.created_at)
        if sort == VideoSort.OLDEST:
            stmt = stmt.order_by(published.asc(), Video.id.asc())
        elif sort == VideoSort.POPULAR:
            stmt = stmt.order_by(Video.view_count.desc(), published.desc(), Video.id.desc())
        else:
            stmt = stmt.order_by(published.desc(), Video.id.desc())
        return stmt

    def search_published(self, search: str, category_slug: str | None, sort: VideoSort, page: int, page_size: int) -> Page[Video]:
        return self.paginate(self.published_query(search, category_slug, sort), page, page_size)

    def latest(self, limit: int) -> list[Video]:
        return list(self.session.scalars(self.published_query().limit(limit)).unique())

    def popular(self, limit: int) -> list[Video]:
        return list(self.session.scalars(self.published_query(sort=VideoSort.POPULAR).limit(limit)).unique())

    def featured(self, limit: int = 1) -> list[Video]:
        stmt = self.published_query().where(Video.is_featured.is_(True)).limit(limit)
        return list(self.session.scalars(stmt).unique())

    def related(self, video: Video, limit: int = 4) -> list[Video]:
        """Same category first, then the newest others."""
        result: list[Video] = []
        if video.category_id is not None:
            stmt = self.published_query().where(Video.category_id == video.category_id, Video.id != video.id).limit(limit)
            result = list(self.session.scalars(stmt).unique())
        if len(result) < limit:
            exclude = [video.id, *(v.id for v in result)]
            stmt = self.published_query().where(Video.id.not_in(exclude)).limit(limit - len(result))
            result += list(self.session.scalars(stmt).unique())
        return result

    def published_stats(self) -> tuple[int, int]:
        """(number of published videos, their total views)."""
        row = self.session.execute(
            select(func.count(Video.id), func.coalesce(func.sum(Video.view_count), 0)).where(Video.status == VideoStatus.PUBLISHED)
        ).one()
        return int(row[0]), int(row[1])


class CategoryRepository(Repository[Category]):
    model = Category

    def ordered(self) -> Sequence[Category]:
        return self.session.scalars(select(Category).order_by(Category.sort_order, Category.name)).all()

    def with_published_counts(self) -> list[tuple[Category, int]]:
        count = func.count(Video.id)
        stmt = (
            select(Category, count)
            .outerjoin(Video, (Video.category_id == Category.id) & (Video.status == VideoStatus.PUBLISHED))
            .group_by(Category.id)
            .order_by(Category.sort_order, Category.name)
        )
        return [(c, int(n)) for c, n in self.session.execute(stmt).all()]


class ChannelRepository(Repository[YoutubeChannel]):
    model = YoutubeChannel

    def current(self) -> YoutubeChannel | None:
        return self.session.scalar(select(YoutubeChannel).order_by(YoutubeChannel.id).limit(1))


__all__ = ["CategoryRepository", "ChannelRepository", "VideoRepository"]
