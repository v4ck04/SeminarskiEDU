"""Service container shared by every browser session (services are stateless)."""

from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache

from config.settings import Settings, get_settings
from services.auth_service import AuthService


@dataclass(frozen=True)
class Services:
    settings: Settings
    auth: AuthService


@lru_cache(maxsize=1)
def get_services() -> Services:
    settings = get_settings()
    return Services(settings=settings, auth=AuthService(settings))
