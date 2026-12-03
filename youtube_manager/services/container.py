"""Service container shared by every browser session (services are stateless)."""

from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache

from config.settings import Settings, get_settings
from services.auth_service import AuthService
from services.contact_service import ContactService
from services.media_service import MediaService
from services.news_service import NewsService
from services.video_service import VideoService
from services.youtube_service import YouTubeService


@dataclass(frozen=True)
class Services:
    settings: Settings
    auth: AuthService
    videos: VideoService
    youtube: YouTubeService
    contact: ContactService
    media: MediaService
    news: NewsService


@lru_cache(maxsize=1)
def get_services() -> Services:
    settings = get_settings()
    media = MediaService(settings)
    return Services(
        settings=settings,
        auth=AuthService(settings),
        videos=VideoService(settings),
        youtube=YouTubeService(settings),
        contact=ContactService(settings),
        media=media,
        news=NewsService(settings, media),
    )
