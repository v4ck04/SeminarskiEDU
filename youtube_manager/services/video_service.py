"""Public video catalogue: listing, search, detail, home page sections."""

from __future__ import annotations

from config.settings import Settings
from core.enums import VideoSort, VideoStatus
from core.exceptions import NotFoundError
from database.connection import session_scope
from models import Video
from repositories.video_repository import CategoryRepository, VideoRepository
from services.dto import CategoryOption, HomeData, VideoCard, VideoDetail, VideoPage, default_thumbnail
from utils.validators import YOUTUBE_ID_RE

MAX_SEARCH_LENGTH = 100


def to_card(video: Video) -> VideoCard:
    return VideoCard(
        id=video.id,
        youtube_id=video.youtube_id,
        title=video.title,
        thumbnail_url=video.thumbnail_url or default_thumbnail(video.youtube_id),
        published_at=video.published_at or video.created_at,
        duration_seconds=video.duration_seconds,
        view_count=video.view_count,
        category_name=video.category.name if video.category else None,
        is_featured=video.is_featured,
    )


def parse_sort(value: str | None) -> VideoSort:
    try:
        return VideoSort(value or VideoSort.NEWEST)
    except ValueError:
        return VideoSort.NEWEST


class VideoService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def list_published(self, search: str = "", category_slug: str | None = None, sort: VideoSort = VideoSort.NEWEST,
                       page: int = 1, page_size: int | None = None) -> VideoPage:
        search = (search or "").strip()[:MAX_SEARCH_LENGTH]
        with session_scope() as s:
            result = VideoRepository(s).search_published(search, category_slug or None, sort, page, page_size or self.settings.page_size)
            return VideoPage(
                items=[to_card(v) for v in result.items],
                total=result.total,
                page=result.page,
                pages=result.pages,
                start=result.start,
                end=result.end,
            )

    def get_published(self, youtube_id: str) -> VideoDetail:
        if not youtube_id or not YOUTUBE_ID_RE.fullmatch(youtube_id):
            raise NotFoundError("videos.not_found")
        with session_scope() as s:
            video = VideoRepository(s).by_youtube_id(youtube_id)
            if video is None or video.status != VideoStatus.PUBLISHED:
                raise NotFoundError("videos.not_found")
            return VideoDetail(
                card=to_card(video),
                description=video.description,
                like_count=video.like_count,
                category_slug=video.category.slug if video.category else None,
            )

    def related(self, youtube_id: str, limit: int = 4) -> list[VideoCard]:
        with session_scope() as s:
            repo = VideoRepository(s)
            video = repo.by_youtube_id(youtube_id)
            if video is None:
                return []
            return [to_card(v) for v in repo.related(video, limit)]

    def home(self, latest: int = 8, popular: int = 4) -> HomeData:
        with session_scope() as s:
            repo = VideoRepository(s)
            featured = repo.featured(1)
            latest_videos = repo.latest(latest + 1)
            hero = featured[0] if featured else (latest_videos[0] if latest_videos else None)
            latest_cards = [to_card(v) for v in latest_videos if hero is None or v.id != hero.id][:latest]
            popular_cards = [to_card(v) for v in repo.popular(popular)] if len(latest_videos) > latest else []
            return HomeData(hero=to_card(hero) if hero else None, latest=latest_cards, popular=popular_cards)

    def categories(self, only_with_videos: bool = True) -> list[CategoryOption]:
        with session_scope() as s:
            return [
                CategoryOption(slug=c.slug, name=c.name, video_count=n)
                for c, n in CategoryRepository(s).with_published_counts()
                if n > 0 or not only_with_videos
            ]
