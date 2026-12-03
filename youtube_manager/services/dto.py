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


# --- news -------------------------------------------------------------------------
@dataclass(frozen=True)
class NewsCard:
    id: int
    slug: str
    title: str
    excerpt: str | None
    cover_image: str | None
    published_at: datetime | None
    author_name: str
    is_featured: bool


@dataclass(frozen=True)
class NewsImageItem:
    id: int
    path: str
    caption: str | None


@dataclass(frozen=True)
class NewsDetail:
    card: NewsCard
    body: str
    embed_youtube_id: str | None
    images: list[NewsImageItem]


@dataclass(frozen=True)
class NewsPage:
    items: list[NewsCard]
    total: int
    page: int
    pages: int


@dataclass(frozen=True)
class AdminNewsRow:
    id: int
    slug: str
    title: str
    status: str
    publish_at: datetime | None
    updated_at: datetime
    author_name: str
    is_featured: bool
    is_live: bool  # visible to the public right now


@dataclass(frozen=True)
class AdminNewsPage:
    items: list[AdminNewsRow]
    total: int
    page: int
    pages: int


@dataclass(frozen=True)
class NewsEditData:
    id: int
    slug: str
    title: str
    excerpt: str
    body: str
    cover_image: str | None
    embed_url: str
    status: str
    publish_at: datetime | None
    is_featured: bool
    images: list[NewsImageItem]
    is_live: bool


@dataclass(frozen=True)
class NewsInput:
    """What the editor submits; validated by NewsService.save."""

    title: str
    excerpt: str
    body: str
    embed_url: str
    status: str
    publish_at_text: str
    is_featured: bool


# --- favorites and lists ------------------------------------------------------------
@dataclass(frozen=True)
class ListSummary:
    id: int
    name: str
    description: str | None
    privacy: str
    share_id: str
    video_count: int
    cover_url: str | None
    updated_at: datetime


@dataclass(frozen=True)
class ListDetail:
    summary: ListSummary
    items: list[VideoCard]
    owner_id: int
    owner_name: str
    is_owner: bool


@dataclass(frozen=True)
class ListChoice:
    """A list in the "add to list" dialog and whether it already holds the video."""

    id: int
    name: str
    contains: bool


@dataclass(frozen=True)
class PublicProfile:
    id: int
    full_name: str
    initials: str
    bio: str | None
    avatar_path: str | None
    member_since: datetime
    is_admin: bool
    lists: list[ListSummary]


# --- messaging --------------------------------------------------------------------
@dataclass(frozen=True)
class ConversationSummary:
    id: int
    subject: str
    status: str
    user_id: int
    user_name: str
    last_message_at: datetime
    preview: str
    unread: int


@dataclass(frozen=True)
class MessageItem:
    id: int
    body: str
    sender_name: str
    from_user: bool  # written by the conversation owner (not an administrator)
    mine: bool  # written by the viewer
    created_at: datetime
    read_at: datetime | None


@dataclass(frozen=True)
class ConversationDetail:
    summary: ConversationSummary
    messages: list[MessageItem]
    user_email: str


@dataclass(frozen=True)
class ConversationPage:
    items: list[ConversationSummary]
    total: int
    page: int
    pages: int


# --- administration ---------------------------------------------------------------
@dataclass(frozen=True)
class ActivityItem:
    action: str
    actor_name: str | None
    summary: str | None
    created_at: datetime


@dataclass(frozen=True)
class DashboardData:
    users: int
    users_week: int
    videos: int
    news: int
    unread_messages: int
    new_contacts: int
    activity: list[ActivityItem]
    channel: ChannelInfo


@dataclass(frozen=True)
class AdminVideoRow:
    id: int
    youtube_id: str
    title: str
    thumbnail_url: str
    status: str
    category_id: int | None
    category_name: str | None
    is_featured: bool
    source: str
    view_count: int
    published_at: datetime | None


@dataclass(frozen=True)
class AdminVideoPage:
    items: list[AdminVideoRow]
    total: int
    page: int
    pages: int


@dataclass(frozen=True)
class VideoInput:
    url: str
    title: str
    description: str
    category_id: int | None
    status: str
    is_featured: bool


@dataclass(frozen=True)
class CategoryRow:
    id: int
    name: str
    slug: str
    video_count: int


@dataclass(frozen=True)
class AdminUserRow:
    id: int
    full_name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime
    last_login_at: datetime | None
    google_linked: bool


@dataclass(frozen=True)
class AdminUserPage:
    items: list[AdminUserRow]
    total: int
    page: int
    pages: int


@dataclass(frozen=True)
class ContactRow:
    id: int
    name: str
    email: str
    subject: str
    message: str
    status: str
    created_at: datetime
    user_id: int | None
    handled_by: str | None


@dataclass(frozen=True)
class ContactPage:
    items: list[ContactRow]
    total: int
    page: int
    pages: int


@dataclass(frozen=True)
class YouTubeStatus:
    channel: ChannelInfo
    configured: bool
    oauth_connected: bool
    api_key_configured: bool
    google_enabled: bool
    sync_hours: int
