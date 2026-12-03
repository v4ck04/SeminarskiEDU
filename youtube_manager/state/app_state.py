"""Shared, observable application state (one instance per browser session)."""

from __future__ import annotations

from dataclasses import dataclass, field

import flet as ft

from core.enums import Role
from ui.theme import Breakpoint


@dataclass(frozen=True)
class SessionUser:
    """The signed-in user as the UI sees it (no ORM objects in the UI)."""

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
        parts = [p for p in self.full_name.split() if p]
        if not parts:
            return self.email[:1].upper()
        return (parts[0][0] + (parts[-1][0] if len(parts) > 1 else "")).upper()


@ft.observable
@dataclass
class AppState:
    user: SessionUser | None = None
    dark_mode: bool = True
    width: float = 1280
    unread_messages: int = 0
    favorite_ids: set[int] = field(default_factory=set)

    # --- derived -----------------------------------------------------------
    @property
    def role(self) -> Role | None:
        """None for guests (anonymous visitors)."""
        return self.user.role if self.user else None

    @property
    def is_authenticated(self) -> bool:
        return self.user is not None

    @property
    def is_admin(self) -> bool:
        return self.user is not None and self.user.is_admin

    @property
    def is_phone(self) -> bool:
        return self.width < Breakpoint.PHONE

    @property
    def is_compact(self) -> bool:
        """Phone or narrow tablet: collapse navigation into menus."""
        return self.width < 900

    @property
    def is_desktop(self) -> bool:
        return self.width >= Breakpoint.TABLET
