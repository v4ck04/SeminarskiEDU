"""Temporary page bodies used until each feature's phase lands.

Each pending page shows its real Serbian title and the real empty state for
that screen, so navigation, guards and layouts can be verified end to end.
Every use of `pending_page` is removed by the phase that implements the page
(tracked in docs/PROGRESS.md).
"""

from __future__ import annotations

from collections.abc import Callable

import flet as ft

from i18n import t
from ui.components import content_width, empty_state, page_header


def pending_page(
    title_key: str,
    subtitle_key: str | None,
    empty_key: str,
    hint_key: str | None,
    icon: ft.IconData,
    *,
    admin: bool = False,
) -> Callable[[], ft.Control]:
    @ft.component
    def PendingPage() -> ft.Control:
        column = ft.Column(
            [
                page_header(t(title_key), t(subtitle_key) if subtitle_key else None),
                empty_state(t(empty_key), t(hint_key) if hint_key else None, icon=icon),
            ],
            spacing=24,
        )
        return column if admin else content_width(column)

    PendingPage.__name__ = f"Pending_{title_key.replace('.', '_')}"
    return PendingPage
