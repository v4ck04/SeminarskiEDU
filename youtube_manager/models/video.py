"""Videos and categories."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Index, Integer, String, Text, event
from sqlalchemy.orm import Mapped, mapped_column, relationship

from core.enums import VideoSource, VideoStatus
from database.base import Base, IdMixin, TimestampMixin, UTCDateTime
from models.types import enum_column
from utils.helpers import fold_for_search


class Category(IdMixin, TimestampMixin, Base):
    __tablename__ = "categories"

    name: Mapped[str] = mapped_column(String(60), unique=True)
    slug: Mapped[str] = mapped_column(String(70), unique=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    videos: Mapped[list[Video]] = relationship(back_populates="category")


class Video(IdMixin, TimestampMixin, Base):
    __tablename__ = "videos"
    __table_args__ = (
        CheckConstraint("length(youtube_id) = 11", name="youtube_id_length"),
        CheckConstraint("view_count >= 0", name="view_count_nonnegative"),
        CheckConstraint("duration_seconds IS NULL OR duration_seconds >= 0", name="duration_nonnegative"),
        Index("ix_videos_status_published_at", "status", "published_at"),
    )

    youtube_id: Mapped[str] = mapped_column(String(11), unique=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)
    thumbnail_url: Mapped[str | None] = mapped_column(String(500))
    published_at: Mapped[datetime | None] = mapped_column(UTCDateTime())
    duration_seconds: Mapped[int | None] = mapped_column(Integer)
    view_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False, index=True)
    like_count: Mapped[int | None] = mapped_column(Integer)
    category_id: Mapped[int | None] = mapped_column(ForeignKey("categories.id", ondelete="SET NULL"), index=True)
    status: Mapped[VideoStatus] = enum_column(VideoStatus, default=VideoStatus.PUBLISHED)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    source: Mapped[VideoSource] = enum_column(VideoSource, default=VideoSource.MANUAL)
    synced_at: Mapped[datetime | None] = mapped_column(UTCDateTime())
    # Folded title + description (see utils.helpers.fold_for_search); kept in sync automatically.
    search_text: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)

    category: Mapped[Category | None] = relationship(back_populates="videos")

    @property
    def youtube_url(self) -> str:
        return f"https://www.youtube.com/watch?v={self.youtube_id}"

    @property
    def embed_url(self) -> str:
        return f"https://www.youtube-nocookie.com/embed/{self.youtube_id}"


@event.listens_for(Video, "before_insert")
@event.listens_for(Video, "before_update")
def _update_video_search_text(_mapper, _connection, video: Video) -> None:
    video.search_text = fold_for_search(f"{video.title} {video.description or ''}")
