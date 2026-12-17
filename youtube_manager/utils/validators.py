"""Input validators. Each returns None when valid, or an i18n message key."""

from __future__ import annotations

import re
from urllib.parse import parse_qs, urlparse

PASSWORD_MIN_LENGTH = 8

# Practical email check (RFC 5322 is broader; this matches what users type).
_EMAIL_RE = re.compile(r"^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,}$")
_YOUTUBE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
YOUTUBE_ID_RE = _YOUTUBE_ID_RE


def validate_required(value: str | None) -> str | None:
    return "validation.required" if not value or not value.strip() else None


def validate_email(value: str | None) -> str | None:
    if not value or not value.strip():
        return "validation.required"
    value = value.strip()
    if len(value) > 254 or not _EMAIL_RE.match(value):
        return "validation.email"
    return None


def validate_password(value: str | None) -> str | None:
    if not value:
        return "validation.required"
    if len(value) < PASSWORD_MIN_LENGTH:
        return "validation.password_length"
    if not (any(c.isalpha() for c in value) and any(c.isdigit() for c in value)):
        return "validation.password_strength"
    return None


def validate_length(value: str | None, *, max_length: int, min_length: int = 0, required: bool = True) -> str | None:
    value = (value or "").strip()
    if required and not value:
        return "validation.required"
    if value and len(value) < min_length:
        return "validation.too_short"
    if len(value) > max_length:
        return "validation.too_long"
    return None


def extract_youtube_id(url_or_id: str | None) -> str | None:
    """Accepts watch/short/embed/shorts URLs or a bare 11-character id."""
    if not url_or_id:
        return None
    value = url_or_id.strip()
    if _YOUTUBE_ID_RE.match(value):
        return value
    try:
        parsed = urlparse(value if "://" in value else f"https://{value}")
    except ValueError:
        return None
    host = (parsed.hostname or "").lower().removeprefix("www.").removeprefix("m.")
    candidate: str | None = None
    if host == "youtu.be":
        candidate = parsed.path.lstrip("/").split("/")[0]
    elif host in {"youtube.com", "music.youtube.com", "youtube-nocookie.com"}:
        if parsed.path == "/watch":
            candidate = (parse_qs(parsed.query).get("v") or [None])[0]
        else:
            parts = [p for p in parsed.path.split("/") if p]
            if len(parts) >= 2 and parts[0] in {"embed", "shorts", "live", "v"}:
                candidate = parts[1]
    if candidate and _YOUTUBE_ID_RE.match(candidate):
        return candidate
    return None


def validate_youtube_url(value: str | None) -> str | None:
    if not value or not value.strip():
        return "validation.required"
    return None if extract_youtube_id(value) else "validation.youtube_url"
