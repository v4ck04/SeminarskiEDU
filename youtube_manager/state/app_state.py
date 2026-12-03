"""Shared, observable application state (one instance per browser session)."""

from __future__ import annotations

from dataclasses import dataclass, field

__all__ = ["AppState", "SessionUser"]

import flet as ft

from core.enums import Role
from services.dto import SessionUser
from ui.theme import Breakpoint


@ft.observable
@dataclass
class AppState:
    user: SessionUser | None = None
    dark_mode: bool = True
    width: float = 1280
    height: float = 900
    unread_messages: int = 0
    new_contacts: int = 0  # administrators only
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
