"""Small text helpers."""

from __future__ import annotations

import re
import unicodedata

_SERBIAN_TRANSLIT = str.maketrans({"đ": "dj", "Đ": "Dj"})


def slugify(text: str, max_length: int = 80) -> str:
    """'Šta je novo u 2026?' -> 'sta-je-novo-u-2026' (Serbian-aware, ASCII only)."""
    text = text.translate(_SERBIAN_TRANSLIT)
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text[:max_length].rstrip("-") or "stavka"


def fold_for_search(text: str | None) -> str:
    """Lowercase, strip diacritics and collapse spaces: 'Ćevapi u Đakovici' -> 'cevapi u djakovici'.

    Stored next to searchable text and applied to queries, so searches work with
    or without Serbian diacritics and case-insensitively on SQLite and PostgreSQL.
    """
    if not text:
        return ""
    text = text.translate(_SERBIAN_TRANSLIT).lower()
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    return normalize_whitespace(text)


def normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def truncate(text: str, length: int) -> str:
    text = normalize_whitespace(text)
    if len(text) <= length:
        return text
    return text[: length - 1].rstrip() + "…"
