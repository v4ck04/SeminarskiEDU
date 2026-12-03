"""Shared test fixtures: isolated settings and an in-memory database."""

from __future__ import annotations

import pytest

from config import settings as settings_module
from database import connection


@pytest.fixture(autouse=True)
def isolated_env(monkeypatch, tmp_path):
    """Ignore the developer's .env and use a temp SQLite file per test."""
    for key in list(__import__("os").environ):
        if key.startswith(("APP_", "ADMIN_", "GOOGLE_", "YOUTUBE_")) or key in {"SECRET_KEY", "DATABASE_URL"}:
            monkeypatch.delenv(key, raising=False)
    monkeypatch.setattr(settings_module, "load_dotenv", lambda *a, **k: False)
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'test.db'}")
    settings_module.get_settings.cache_clear()
    yield
    settings_module.get_settings.cache_clear()


@pytest.fixture
def engine():
    eng = connection.init_engine()
    yield eng
    eng.dispose()
