"""Favorites, favorite lists and list items."""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from core.enums import ListPrivacy
from database.base import Base, IdMixin, TimestampMixin
from models.types import enum_column
from models.video import Video

if TYPE_CHECKING:
    from models.user import User


class Favorite(IdMixin, TimestampMixin, Base):
    __tablename__ = "favorites"
    __table_args__ = (UniqueConstraint("user_id", "video_id"),)

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    video_id: Mapped[int] = mapped_column(ForeignKey("videos.id", ondelete="CASCADE"), index=True)

    user: Mapped[User] = relationship(back_populates="favorites")
    video: Mapped[Video] = relationship()


class FavoriteList(IdMixin, TimestampMixin, Base):
    __tablename__ = "favorite_lists"
    __table_args__ = (UniqueConstraint("user_id", "name"),)

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(80))
    description: Mapped[str | None] = mapped_column(Text)
    privacy: Mapped[ListPrivacy] = enum_column(ListPrivacy, default=ListPrivacy.PRIVATE)
    # Unguessable token (secrets.token_urlsafe) used in /deljeno/<share_id>.
    share_id: Mapped[str] = mapped_column(String(32), unique=True)

    user: Mapped[User] = relationship(back_populates="favorite_lists")
    items: Mapped[list[FavoriteListItem]] = relationship(
        back_populates="favorite_list", cascade="all, delete-orphan", passive_deletes=True, order_by="FavoriteListItem.position"
    )


class FavoriteListItem(IdMixin, TimestampMixin, Base):
    __tablename__ = "favorite_list_items"
    __table_args__ = (UniqueConstraint("list_id", "video_id"),)

    list_id: Mapped[int] = mapped_column(ForeignKey("favorite_lists.id", ondelete="CASCADE"), index=True)
    video_id: Mapped[int] = mapped_column(ForeignKey("videos.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    favorite_list: Mapped[FavoriteList] = relationship(back_populates="items")
    video: Mapped[Video] = relationship()
