from config.settings import load_settings
from core.enums import Role
from database.connection import session_scope
from models import Category
from repositories.user_repository import UserRepository
from scripts import init_db
from utils.security import verify_password


def test_init_db_creates_two_admins_and_is_idempotent(engine, monkeypatch):
    monkeypatch.setenv("ADMIN_1_EMAIL", "prvi@vackoyt.test")
    monkeypatch.setenv("ADMIN_1_PASSWORD", "Probna123")
    monkeypatch.setenv("ADMIN_2_EMAIL", "drugi@vackoyt.test")
    settings = load_settings()

    init_db.run_migrations(settings.database_url)
    results = init_db.ensure_admins(settings)
    assert [r.created for r in results] == [True, True]
    assert results[0].password_shown is None  # provided via env, never echoed
    generated = results[1].password_shown
    assert generated

    with session_scope() as s:
        users = UserRepository(s)
        first, second = users.by_email("prvi@vackoyt.test"), users.by_email("DRUGI@vackoyt.test")
        assert first.role == second.role == Role.ADMIN
        assert verify_password("Probna123", first.password_hash)
        assert verify_password(generated, second.password_hash)
        assert users.count_active_admins() == 2

    again = init_db.ensure_admins(settings)
    assert [r.created for r in again] == [False, False]
    assert init_db.ensure_categories() == len(init_db.DEFAULT_CATEGORIES)
    assert init_db.ensure_categories() == 0
    with session_scope() as s:
        assert s.query(Category).count() == len(init_db.DEFAULT_CATEGORIES)


def test_weak_admin_password_is_refused(engine, monkeypatch):
    import pytest

    monkeypatch.setenv("ADMIN_1_EMAIL", "prvi@vackoyt.test")
    monkeypatch.setenv("ADMIN_1_PASSWORD", "slaba")
    settings = load_settings()
    init_db.run_migrations(settings.database_url)
    with pytest.raises(SystemExit):
        init_db.ensure_admins(settings)
