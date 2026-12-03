"""News articles and their gallery images."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Index, Integer, String, Text, event
from sqlalchemy.orm import Mapped, mapped_column, relationship

from core.enums import NewsStatus
from database.base import Base, IdMixin, TimestampMixin, UTCDateTime
from models.types import enum_column
from models.user import User
from utils.helpers import fold_for_search


class News(IdMixin, TimestampMixin, Base):
    __tablename__ = "news"
    __table_args__ = (
        CheckConstraint("status != 'scheduled' OR publish_at IS NOT NULL", name="scheduled_has_date"),
        Index("ix_news_status_publish_at", "status", "publish_at"),
    )

    title: Mapped[str] = mapped_column(String(200))
    slug: Mapped[str] = mapped_column(String(220), unique=True)
    excerpt: Mapped[str | None] = mapped_column(String(400))
    body: Mapped[str] = mapped_column(Text, default="")  # Markdown, rendered without raw HTML
    cover_image_path: Mapped[str | None] = mapped_column(String(255))
    embed_youtube_id: Mapped[str | None] = mapped_column(String(11))
    # RESTRICT: an author's articles must be reassigned before the account is deleted.
    author_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"), index=True)
    status: Mapped[NewsStatus] = enum_column(NewsStatus, default=NewsStatus.DRAFT)
    publish_at: Mapped[datetime | None] = mapped_column(UTCDateTime())
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    # Folded title + excerpt + body for diacritic-insensitive search; kept in sync automatically.
    search_text: Mapped[str] = mapped_column(Text, default="", server_default="", nullable=False)

    author: Mapped[User] = relationship()
    images: Mapped[list[NewsImage]] = relationship(
        back_populates="news", cascade="all, delete-orphan", passive_deletes=True, order_by="NewsImage.sort_order"
    )


class NewsImage(IdMixin, TimestampMixin, Base):
    __tablename__ = "news_images"

    news_id: Mapped[int] = mapped_column(ForeignKey("news.id", ondelete="CASCADE"), index=True)
    file_path: Mapped[str] = mapped_column(String(255))
    caption: Mapped[str | None] = mapped_column(String(200))
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    news: Mapped[News] = relationship(back_populates="images")


@event.listens_for(News, "before_insert")
@event.listens_for(News, "before_update")
def _update_news_search_text(_mapper, _connection, news: News) -> None:
    news.search_text = fold_for_search(f"{news.title} {news.excerpt or ''} {news.body or ''}")
