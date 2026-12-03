"""Domain enumerations. Values are stored in the database as strings."""

from enum import StrEnum


class Role(StrEnum):
    """Stored account roles. A guest (anonymous visitor) has no account and no role."""

    ADMIN = "admin"
    USER = "user"


class VideoStatus(StrEnum):
    DRAFT = "draft"
    PUBLISHED = "published"
    HIDDEN = "hidden"


class VideoSource(StrEnum):
    API = "api"
    MANUAL = "manual"


class NewsStatus(StrEnum):
    DRAFT = "draft"
    SCHEDULED = "scheduled"
    PUBLISHED = "published"


class ListPrivacy(StrEnum):
    PRIVATE = "private"  # owner only
    LINK = "link"  # anyone with the share link
    PUBLIC = "public"  # visible on the owner's profile


class ConversationStatus(StrEnum):
    OPEN = "open"
    ARCHIVED = "archived"


class ContactStatus(StrEnum):
    NEW = "new"
    READ = "read"
    ANSWERED = "answered"
    ARCHIVED = "archived"


class VideoSort(StrEnum):
    NEWEST = "newest"
    OLDEST = "oldest"
    POPULAR = "popular"
