"""Video presentation helpers shared by public pages, favorites and lists."""

from __future__ import annotations

from collections.abc import Callable

import flet as ft

from i18n import format_compact_number, format_duration, format_relative, t, tp
from services.dto import VideoCard
from ui.components.layout import card_grid
from ui.components.media import video_card


def views_label(count: int) -> str:
    """'1 pregled', '3 pregleda', '2,4 hilj. pregleda'."""
    if count < 1000:
        return tp("videos.views", count)
    return t("videos.views_compact", count=format_compact_number(count))


def video_meta(card: VideoCard) -> str:
    parts = [views_label(card.view_count)]
    if card.published_at:
        parts.append(format_relative(card.published_at))
    return " · ".join(parts)


def video_tile(card: VideoCard, on_open: Callable[[str], None], trailing: ft.Control | None = None) -> ft.Container:
    return video_card(
        title_text=card.title,
        thumbnail_url=card.thumbnail_url,
        meta=video_meta(card),
        duration=format_duration(card.duration_seconds) or None,
        badge=t("common.featured") if card.is_featured else None,
        on_click=lambda _: on_open(card.youtube_id),
        trailing=trailing,
    )


def video_grid(cards: list[VideoCard], on_open: Callable[[str], None], cols: dict | None = None) -> ft.ResponsiveRow:
    return card_grid([video_tile(c, on_open) for c in cards], cols)
