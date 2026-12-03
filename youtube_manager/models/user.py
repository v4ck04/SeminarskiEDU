"""Users and their login sessions."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from core.enums import Role
from database.base import Base, IdMixin, TimestampMixin, UTCDateTime
from models.types import enum_column

if TYPE_CHECKING:
    from models.conversation import Conversation
    from models.favorite import Favorite, FavoriteList


class User(IdMixin, TimestampMixin, Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("length(email) >= 3", name="email_length"),
        CheckConstraint("failed_login_count >= 0", name="failed_login_nonnegative"),
    )

    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    # Nullable: accounts created through Google sign-in have no local password.
    password_hash: Mapped[str | None] = mapped_column(String(100))
    full_name: Mapped[str] = mapped_column(String(120))
    role: Mapped[Role] = enum_column(Role, default=Role.USER, index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    bio: Mapped[str | None] = mapped_column(Text)
    avatar_path: Mapped[str | None] = mapped_column(String(255))
    google_sub: Mapped[str | None] = mapped_column(String(64), unique=True)
    last_login_at: Mapped[datetime | None] = mapped_column(UTCDateTime())
    failed_login_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    locked_until: Mapped[datetime | None] = mapped_column(UTCDateTime())

    sessions: Mapped[list[UserSession]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)
    favorites: Mapped[list[Favorite]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)
    favorite_lists: Mapped[list[FavoriteList]] = relationship(back_populates="user", cascade="all, delete-orphan", passive_deletes=True)
    conversations: Mapped[list[Conversation]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True, foreign_keys="Conversation.user_id"
    )

    def __repr__(self) -> str:
        return f"<User {self.id} {self.email} {self.role}>"


class UserSession(IdMixin, TimestampMixin, Base):
    """A login session. Only a SHA-256 hash of the token is stored."""

    __tablename__ = "user_sessions"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    expires_at: Mapped[datetime] = mapped_column(UTCDateTime(), index=True)
    revoked_at: Mapped[datetime | None] = mapped_column(UTCDateTime())
    last_seen_at: Mapped[datetime | None] = mapped_column(UTCDateTime())
    user_agent: Mapped[str | None] = mapped_column(String(255))

    user: Mapped[User] = relationship(back_populates="sessions")
