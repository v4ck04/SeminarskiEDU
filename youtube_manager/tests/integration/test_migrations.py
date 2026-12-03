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
