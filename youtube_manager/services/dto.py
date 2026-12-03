"""Data transfer objects returned by services (never ORM objects)."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from core.enums import Role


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
        parts = [p for p in self.full_name.split() if p]
        if not parts:
            return self.email[:1].upper()
        return (parts[0][0] + (parts[-1][0] if len(parts) > 1 else "")).upper()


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
