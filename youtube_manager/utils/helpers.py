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


def normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def truncate(text: str, length: int) -> str:
    text = normalize_whitespace(text)
    if len(text) <= length:
        return text
    return text[: length - 1].rstrip() + "…"
