"""Contact submissions, activity log and the YouTube channel connection."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from core.enums import ContactStatus
from database.base import Base, IdMixin, TimestampMixin, UTCDateTime
from models.types import enum_column
from models.user import User


class ContactSubmission(IdMixin, TimestampMixin, Base):
    __tablename__ = "contact_submissions"
    __table_args__ = (Index("ix_contact_status_created", "status", "created_at"),)

    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(254))
    subject: Mapped[str] = mapped_column(String(150))
    message: Mapped[str] = mapped_column(Text)
    status: Mapped[ContactStatus] = enum_column(ContactStatus, default=ContactStatus.NEW)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))  # sender, if signed in
    handled_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))

    handled_by: Mapped[User | None] = relationship(foreign_keys=[handled_by_id])


class ActivityLog(IdMixin, TimestampMixin, Base):
    """Audit trail for the admin dashboard ("Nedavna aktivnost")."""

    __tablename__ = "activity_log"

    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), index=True)
    action: Mapped[str] = mapped_column(String(50), index=True)  # e.g. "user.registered", "news.published"
    entity_type: Mapped[str | None] = mapped_column(String(30))
    entity_id: Mapped[int | None] = mapped_column(Integer)
    summary: Mapped[str | None] = mapped_column(String(255))

    user: Mapped[User | None] = relationship()


class YoutubeChannel(IdMixin, TimestampMixin, Base):
    """The connected channel (single row). The OAuth refresh token is Fernet-encrypted."""

    __tablename__ = "youtube_channel"

    channel_id: Mapped[str] = mapped_column(String(40), unique=True)
    title: Mapped[str] = mapped_column(String(150))
    custom_url: Mapped[str | None] = mapped_column(String(100))
    thumbnail_url: Mapped[str | None] = mapped_column(String(500))
    subscriber_count: Mapped[int | None] = mapped_column(Integer)
    uploads_playlist_id: Mapped[str | None] = mapped_column(String(40))
    refresh_token_encrypted: Mapped[str | None] = mapped_column(Text)
    connected_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    last_sync_at: Mapped[datetime | None] = mapped_column(UTCDateTime())
