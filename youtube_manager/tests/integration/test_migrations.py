"""Alembic migrations match the models and are PostgreSQL compatible."""

from pathlib import Path

from alembic import command
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from alembic.autogenerate import compare_metadata

import models  # noqa: F401
from database.base import Base
from database.connection import get_engine

ROOT = Path(__file__).resolve().parents[2]


def _config() -> Config:
    cfg = Config(str(ROOT / "alembic.ini"))
    cfg.set_main_option("script_location", str(ROOT / "database" / "migrations"))
    return cfg


def test_upgrade_matches_models_and_downgrades(engine):
    cfg = _config()
    with engine.begin() as conn:
        cfg.attributes["connection"] = conn
        command.upgrade(cfg, "head")
    with engine.connect() as conn:
        diff = compare_metadata(MigrationContext.configure(conn, opts={"render_as_batch": True}), Base.metadata)
    assert diff == []
    with engine.begin() as conn:
        cfg.attributes["connection"] = conn
        command.downgrade(cfg, "base")


def test_offline_sql_for_postgresql(capsys):
    cfg = _config()
    cfg.attributes["database_url"] = "postgresql://vackoyt@localhost/vackoyt"
    command.upgrade(cfg, "head", sql=True)
    sql = capsys.readouterr().out
    assert "CREATE TABLE users" in sql
    assert "TIMESTAMP WITH TIME ZONE" in sql
    assert "CONSTRAINT ck_users_role_enum CHECK" in sql or "role_enum" in sql


def test_0002_backfills_search_text(engine):
    import sqlalchemy as sa

    cfg = _config()
    with engine.begin() as conn:
        cfg.attributes["connection"] = conn
        command.upgrade(cfg, "0001")
        conn.execute(sa.text(
            "INSERT INTO videos (youtube_id, title, description, view_count, status, is_featured, source, created_at, updated_at) "
            "VALUES ('abcdefghijk', 'Ćevapi u Đakovici', 'Šta JE novo', 0, 'published', 0, 'manual', '2026-01-01', '2026-01-01')"
        ))
        command.upgrade(cfg, "head")
        value = conn.execute(sa.text("SELECT search_text FROM videos")).scalar_one()
    assert value == "cevapi u djakovici sta je novo"


def test_0003_backfills_news_search_text(engine):
    import sqlalchemy as sa

    cfg = _config()
    with engine.begin() as conn:
        cfg.attributes["connection"] = conn
        command.upgrade(cfg, "0002")
        conn.execute(sa.text(
            "INSERT INTO users (email, password_hash, full_name, role, is_active, failed_login_count, created_at, updated_at) "
            "VALUES ('a@primer.rs', 'x', 'Admin', 'admin', 1, 0, '2026-01-01', '2026-01-01')"
        ))
        conn.execute(sa.text(
            "INSERT INTO news (title, slug, excerpt, body, status, is_featured, author_id, created_at, updated_at) "
            "VALUES ('Žurka u Čačku', 'zurka', 'Uvod', 'Đuveč', 'draft', 0, 1, '2026-01-01', '2026-01-01')"
        ))
        command.upgrade(cfg, "head")
        value = conn.execute(sa.text("SELECT search_text FROM news")).scalar_one()
    assert value == "zurka u cacku uvod djuvec"
