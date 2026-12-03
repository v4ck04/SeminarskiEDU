from sqlalchemy import text

from database.connection import session_scope


def test_sqlite_foreign_keys_enabled(engine):
    with engine.connect() as conn:
        assert conn.execute(text("PRAGMA foreign_keys")).scalar() == 1


def test_session_scope_rolls_back_on_error(engine):
    with session_scope() as s:
        s.execute(text("CREATE TABLE t (id INTEGER PRIMARY KEY)"))
    try:
        with session_scope() as s:
            s.execute(text("INSERT INTO t (id) VALUES (1)"))
            raise RuntimeError("boom")
    except RuntimeError:
        pass
    with session_scope() as s:
        assert s.execute(text("SELECT COUNT(*) FROM t")).scalar() == 0
