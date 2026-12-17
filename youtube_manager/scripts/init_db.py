"""Initialize the JutjubAnaliza database.

    python -m scripts.init_db            # migrate + create administrators + default categories
    python -m scripts.init_db --reset-admin-passwords

Administrators come from ADMIN_1_* / ADMIN_2_* environment variables. A missing
password is generated and printed exactly once. Passwords are stored only as
bcrypt hashes. Running the script again is safe: existing accounts are left
unchanged unless --reset-admin-passwords is given.
"""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402

from config.settings import Settings, get_settings  # noqa: E402
from core.enums import Role  # noqa: E402
from database.connection import get_engine, init_engine, session_scope  # noqa: E402
from models import Category, User  # noqa: E402
from repositories.user_repository import UserRepository  # noqa: E402
from utils.helpers import slugify  # noqa: E402
from utils.security import generate_password, hash_password  # noqa: E402
from utils.validators import validate_email, validate_password  # noqa: E402

DEFAULT_CATEGORIES = ["Saveti za kanal", "Analitika", "Montaža", "Strategija", "Iza kamere"]


@dataclass
class AdminResult:
    email: str
    created: bool
    password_shown: str | None  # only set when the script generated the password


def run_migrations(database_url: str) -> None:
    cfg = Config(str(PROJECT_ROOT / "alembic.ini"))
    cfg.set_main_option("script_location", str(PROJECT_ROOT / "database" / "migrations"))
    cfg.attributes["database_url"] = database_url
    with get_engine().begin() as connection:
        cfg.attributes["connection"] = connection
        command.upgrade(cfg, "head")


def ensure_admins(settings: Settings, reset_passwords: bool = False) -> list[AdminResult]:
    results: list[AdminResult] = []
    with session_scope() as session:
        users = UserRepository(session)
        for seed in settings.admins:
            if validate_email(seed.email):
                raise SystemExit(f"Invalid administrator email: {seed.email}")
            generated = None
            password = seed.password
            if password is None:
                generated = password = generate_password()
            elif problem := validate_password(password):
                raise SystemExit(f"Password for {seed.email} is too weak ({problem}).")

            user = users.by_email(seed.email)
            if user is None:
                users.add(
                    User(
                        email=seed.email,
                        full_name=seed.full_name,
                        password_hash=hash_password(password),
                        role=Role.ADMIN,
                        is_active=True,
                    )
                )
                results.append(AdminResult(seed.email, True, generated))
                continue

            changed = False
            if user.role != Role.ADMIN or not user.is_active:
                user.role, user.is_active = Role.ADMIN, True
                changed = True
            if reset_passwords:
                user.password_hash = hash_password(password)
                user.failed_login_count, user.locked_until = 0, None
                changed = True
            results.append(AdminResult(seed.email, False, generated if reset_passwords else None))
            if changed:
                session.flush()
    return results


def ensure_categories() -> int:
    created = 0
    with session_scope() as session:
        existing = {c.slug for c in session.query(Category).all()}
        for order, name in enumerate(DEFAULT_CATEGORIES):
            slug = slugify(name)
            if slug not in existing:
                session.add(Category(name=name, slug=slug, sort_order=order))
                created += 1
    return created


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Initialize the JutjubAnaliza database.")
    parser.add_argument("--reset-admin-passwords", action="store_true", help="set admin passwords from env again")
    parser.add_argument("--skip-categories", action="store_true", help="do not create default categories")
    args = parser.parse_args(argv)

    settings = get_settings()
    init_engine(settings.database_url)
    print(f"Database: {settings.database_url.split('@')[-1]}")
    run_migrations(settings.database_url)
    print("Migrations: up to date")

    if not settings.admins:
        print("No ADMIN_1_EMAIL / ADMIN_2_EMAIL set: no administrators created.", file=sys.stderr)
    for result in ensure_admins(settings, args.reset_admin_passwords):
        state = "created" if result.created else "exists"
        print(f"Administrator {result.email}: {state}")
        if result.password_shown:
            print(f"  Generated password (shown once, store it safely): {result.password_shown}")
    if len(settings.admins) < 2:
        print("Note: the specification expects two administrator accounts.", file=sys.stderr)

    if not args.skip_categories:
        print(f"Categories created: {ensure_categories()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
