from __future__ import annotations

import flet as ft

from i18n import t
from state.context import use_app
from ui.components import content_width, empty_state, primary_button
from ui.navigation.routes import R


@ft.component
def NotFoundPage() -> ft.Control:
    app = use_app()
    return content_width(
        ft.Column(
            [
                empty_state(t("errors.not_found"), t("errors.not_found_hint"), icon=ft.Icons.TRAVEL_EXPLORE),
                ft.Row([primary_button(t("errors.go_home"), lambda _: app.navigate(R.HOME))], alignment=ft.MainAxisAlignment.CENTER),
            ],
            spacing=16,
            horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
        )
    )
