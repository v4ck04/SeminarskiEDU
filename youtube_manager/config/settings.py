"""Typed application settings loaded from environment variables.

Values come from the process environment, optionally pre-loaded from a
`.env` file in the project root. Secrets (passwords, OAuth client secret,
API keys) are only ever read from the environment, never hardcoded.
"""

from __future__ import annotations

import json
import os
from dataclasses import dataclass, field
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent.parent


class SettingsError(RuntimeError):
    """Raised when configuration is missing or invalid."""


def _env(name: str, default: str | None = None) -> str | None:
    value = os.environ.get(name)
    if value is None or value.strip() == "":
        return default
    return value.strip()


def _env_int(name: str, default: int) -> int:
    raw = _env(name)
    if raw is None:
        return default
    try:
        return int(raw)
    except ValueError as exc:
        raise SettingsError(f"Environment variable {name} must be an integer, got {raw!r}") from exc


def _env_bool(name: str, default: bool) -> bool:
    raw = _env(name)
    if raw is None:
        return default
    return raw.lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class AdminSeed:
    """Credentials for one initial administrator account (from env)."""

    email: str
    full_name: str
    password: str | None = field(repr=False)  # None -> init script generates a strong one


@dataclass(frozen=True)
class GoogleOAuthSettings:
    client_id: str | None
    client_secret: str | None = field(repr=False)
    redirect_url: str

    @property
    def enabled(self) -> bool:
        return bool(self.client_id and self.client_secret)


@dataclass(frozen=True)
class Settings:
    app_name: str
    env: str
    debug: bool
    secret_key: str = field(repr=False)
    database_url: str
    host: str
    port: int
    public_url: str | None
    locale: str
    timezone: str
    upload_dir: Path
    max_upload_mb: int
    session_days: int
    page_size: int
    youtube_api_key: str | None = field(repr=False)
    youtube_channel_id: str | None
    youtube_sync_hours: int
    google: GoogleOAuthSettings
    admins: tuple[AdminSeed, ...] = field(default_factory=tuple)

    @property
    def is_production(self) -> bool:
        return self.env == "production"

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024


def _load_google_oauth(port: int) -> GoogleOAuthSettings:
    client_id = _env("GOOGLE_CLIENT_ID")
    client_secret = _env("GOOGLE_CLIENT_SECRET")

    # Optional: path to the client_secret_*.json downloaded from Google Cloud.
    secret_file = _env("GOOGLE_CLIENT_SECRET_FILE")
    if secret_file and not (client_id and client_secret):
        path = Path(secret_file)
        if not path.is_absolute():
            path = PROJECT_ROOT / path
        if not path.exists():
            raise SettingsError(f"GOOGLE_CLIENT_SECRET_FILE points to a missing file: {path}")
        data = json.loads(path.read_text(encoding="utf-8"))
        block = data.get("web") or data.get("installed") or {}
        client_id = client_id or block.get("client_id")
        client_secret = client_secret or block.get("client_secret")

    redirect_url = _env("GOOGLE_REDIRECT_URL", f"http://localhost:{port}/oauth_callback")
    return GoogleOAuthSettings(client_id=client_id, client_secret=client_secret, redirect_url=redirect_url)


def _load_admins() -> tuple[AdminSeed, ...]:
    admins: list[AdminSeed] = []
    for index in (1, 2):
        email = _env(f"ADMIN_{index}_EMAIL")
        if not email:
            continue
        admins.append(
            AdminSeed(
                email=email.lower(),
                full_name=_env(f"ADMIN_{index}_NAME", f"Administrator {index}") or "",
                password=_env(f"ADMIN_{index}_PASSWORD"),
            )
        )
    return tuple(admins)


def load_settings(env_file: Path | None = None) -> Settings:
    """Build a Settings object from the environment (and `.env` if present)."""
    load_dotenv(env_file or PROJECT_ROOT / ".env", override=False)

    env = _env("APP_ENV", "development") or "development"
    secret_key = _env("SECRET_KEY")
    if not secret_key:
        if env == "production":
            raise SettingsError("SECRET_KEY must be set in production.")
        # Development fallback: stable per checkout, never used in production.
        secret_key = "dev-only-insecure-secret-key-change-me"
    if env == "production" and len(secret_key) < 32:
        raise SettingsError("SECRET_KEY must be at least 32 characters in production.")

    port = _env_int("APP_PORT", 8550)
    upload_dir = Path(_env("UPLOAD_DIR", "assets/uploads") or "assets/uploads")
    if not upload_dir.is_absolute():
        upload_dir = PROJECT_ROOT / upload_dir

    if not upload_dir.resolve().is_relative_to((PROJECT_ROOT / "assets").resolve()):
        raise SettingsError("UPLOAD_DIR must be inside the assets directory so uploaded images can be served.")

    database_url = _env("DATABASE_URL", f"sqlite:///{PROJECT_ROOT / 'data' / 'vackoyt.db'}")

    return Settings(
        app_name=_env("APP_NAME", "JutjubAnaliza") or "JutjubAnaliza",
        env=env,
        debug=_env_bool("APP_DEBUG", env != "production"),
        secret_key=secret_key,
        database_url=database_url or "",
        host=_env("APP_HOST", "127.0.0.1") or "127.0.0.1",
        port=port,
        public_url=_env("APP_PUBLIC_URL"),
        locale=_env("APP_LOCALE", "sr-Latn-RS") or "sr-Latn-RS",
        timezone=_env("APP_TIMEZONE", "Europe/Belgrade") or "Europe/Belgrade",
        upload_dir=upload_dir,
        max_upload_mb=_env_int("MAX_UPLOAD_MB", 5),
        session_days=_env_int("SESSION_DAYS", 7),
        page_size=_env_int("PAGE_SIZE", 12),
        youtube_api_key=_env("YOUTUBE_API_KEY"),
        youtube_channel_id=_env("YOUTUBE_CHANNEL_ID"),
        youtube_sync_hours=_env_int("YOUTUBE_SYNC_HOURS", 6),
        google=_load_google_oauth(port),
        admins=_load_admins(),
    )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Process-wide cached settings."""
    return load_settings()
