"""Data transfer objects returned by services (never ORM objects)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from core.enums import Role


def initials_for(full_name: str, email: str = "") -> str:
    """'Đorđe Šćekić' -> 'ĐŠ'."""
    parts = [p for p in full_name.split() if p]
    if not parts:
        return email[:1].upper()
    return (parts[0][0] + (parts[-1][0] if len(parts) > 1 else "")).upper()


@dataclass(frozen=True)
class SessionUser:
    """The signed-in user as the UI sees it."""

    id: int
    email: str
    full_name: str
    role: Role
    avatar_path: str | None = None

    @property
    def is_admin(self) -> bool:
        return self.role == Role.ADMIN

    @property
    def initials(self) -> str:
        return initials_for(self.full_name, self.email)


@dataclass(frozen=True)
class AuthResult:
    user: SessionUser
    token: str  # raw session token; only its hash is stored server-side


@dataclass(frozen=True)
class Profile:
    id: int
    email: str
    full_name: str
    role: Role
    bio: str | None
    avatar_path: str | None
    created_at: datetime
    last_login_at: datetime | None
    has_password: bool
    google_linked: bool


# --- videos -------------------------------------------------------------------
def default_thumbnail(youtube_id: str) -> str:
    return f"https://i.ytimg.com/vi/{youtube_id}/mqdefault.jpg"  # 16:9, no letterbox bars


@dataclass(frozen=True)
class VideoCard:
    id: int
    youtube_id: str
    title: str
    thumbnail_url: str
    published_at: datetime | None
    duration_seconds: int | None
    view_count: int
    category_name: str | None
    is_featured: bool


@dataclass(frozen=True)
class VideoDetail:
    card: VideoCard
    description: str | None
    like_count: int | None
    category_slug: str | None

    @property
    def youtube_url(self) -> str:
        return f"https://www.youtube.com/watch?v={self.card.youtube_id}"

    @property
    def embed_url(self) -> str:
        # Privacy-enhanced embed; `rel=0` keeps suggestions to this channel.
        return f"https://www.youtube-nocookie.com/embed/{self.card.youtube_id}?rel=0&modestbranding=1&hl=sr-Latn&cc_lang_pref=sr-Latn"


@dataclass(frozen=True)
class CategoryOption:
    slug: str
    name: str
    video_count: int


@dataclass(frozen=True)
class VideoPage:
    items: list[VideoCard]
    total: int
    page: int
    pages: int
    start: int
    end: int


@dataclass(frozen=True)
class HomeData:
    hero: VideoCard | None
    latest: list[VideoCard]
    popular: list[VideoCard]


@dataclass(frozen=True)
class ChannelInfo:
    title: str | None
    url: str | None
    thumbnail_url: str | None
    subscriber_count: int | None
    video_count: int
    total_views: int
    last_sync_at: datetime | None
    connected: bool


@dataclass(frozen=True)
class TeamMember:
    full_name: str
    initials: str
    bio: str | None
    avatar_path: str | None


@dataclass(frozen=True)
class SyncResult:
    created: int
    updated: int
    skipped: int
    channel_title: str
