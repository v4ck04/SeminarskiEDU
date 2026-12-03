"""Home page. Phase 2: brand hero; video and news sections arrive in phase 5/6."""

from __future__ import annotations

import flet as ft

from i18n import t
from state.context import use_app
from ui.components import content_width, display, empty_state, eyebrow, muted, primary_button, secondary_button, section_header
from ui.navigation.routes import R
from ui.theme import Radius, Space


def hero(app) -> ft.Container:  # noqa: ANN001
    phone = app.state.is_phone
    text = ft.Column(
        [
            eyebrow(t("app.name")),
            display(t("app.tagline"), size=30 if phone else 42),
            ft.Row(
                [
                    primary_button(t("nav.videos"), lambda _: app.navigate(R.VIDEOS), icon=ft.Icons.PLAY_ARROW_ROUNDED),
                    secondary_button(t("nav.news"), lambda _: app.navigate(R.NEWS)),
                ],
                wrap=True,
                spacing=Space.SM,
            ),
        ],
        spacing=Space.MD,
        tight=True,
    )
    logo = ft.Image(src="images/logo.png", width=220 if not phone else 140, height=220 if not phone else 140)
    return ft.Container(
        padding=ft.Padding.symmetric(horizontal=Space.LG, vertical=Space.XL),
        border_radius=Radius.LG,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        gradient=ft.RadialGradient(
            center=ft.Alignment(-0.9, -1.0),
            radius=1.6,
            colors=[ft.Colors.with_opacity(0.22, ft.Colors.PRIMARY), ft.Colors.with_opacity(0.0, ft.Colors.PRIMARY)],
        ),
        content=ft.ResponsiveRow(
            vertical_alignment=ft.CrossAxisAlignment.CENTER,
            run_spacing=Space.LG,
            controls=[
                ft.Container(text, col={"xs": 12, "md": 8}),
                ft.Container(logo, col={"xs": 12, "md": 4}, alignment=ft.Alignment.CENTER),
            ],
        ),
    )


@ft.component
def HomePage() -> ft.Control:
    app = use_app()
    return content_width(
        ft.Column(
            [
                hero(app),
                section_header(t("home.latest_videos"), t("action.view_all"), lambda _: app.navigate(R.VIDEOS)),
                empty_state(t("videos.empty"), t("videos.empty_hint"), icon=ft.Icons.SMART_DISPLAY_OUTLINED),
                section_header(t("home.latest_news"), t("action.view_all"), lambda _: app.navigate(R.NEWS)),
                empty_state(t("news.empty"), t("news.empty_hint"), icon=ft.Icons.NEWSPAPER_OUTLINED),
            ],
            spacing=Space.LG,
        )
    )
