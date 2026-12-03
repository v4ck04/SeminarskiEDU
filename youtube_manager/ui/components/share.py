"""Share dialog with a copyable link."""

from __future__ import annotations

import flet as ft

from i18n import t
from state.context import AppContext
from ui.components.buttons import primary_button
from ui.components.typography import muted
from ui.theme import Radius, Space


def share_dialog(app: AppContext, link: str, title_key: str, text_key: str) -> ft.AlertDialog:
    async def copy(_) -> None:  # noqa: ANN001
        app.close_dialog()
        await app.copy(link)

    return ft.AlertDialog(
        title=ft.Text(t(title_key)),
        content=ft.Container(
            width=460,
            content=ft.Column(
                [
                    muted(t(text_key), size=14),
                    ft.TextField(value=link, read_only=True, dense=True, border_radius=Radius.SM, text_size=13.5),
                ],
                tight=True,
                spacing=Space.SM,
            ),
        ),
        actions=[
            ft.TextButton(content=t("action.close"), on_click=lambda _: app.close_dialog()),
            primary_button(t("action.copy_link"), copy, icon=ft.Icons.LINK),
        ],
    )
