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


@pytest.fixture
def db(engine):
    """Fresh schema (from models) for each test."""
    import models  # noqa: F401
    from database.base import Base

    Base.metadata.create_all(engine)
    yield engine


@pytest.fixture
def session(db):
    """A session that is rolled back after the test (tests may trigger DB errors on purpose)."""
    from database import connection

    s = connection._session_factory()
    try:
        yield s
    finally:
        s.rollback()
        s.close()


@pytest.fixture
def make_user(session):
    from core.enums import Role
    from models import User

    counter = {"n": 0}

    def _make(role=Role.USER, **kwargs):
        counter["n"] += 1
        user = User(
            email=kwargs.pop("email", f"korisnik{counter['n']}@primer.rs"),
            full_name=kwargs.pop("full_name", f"Korisnik {counter['n']}"),
            password_hash=kwargs.pop("password_hash", None),
            role=role,
            **kwargs,
        )
        session.add(user)
        session.flush()
        return user

    return _make
