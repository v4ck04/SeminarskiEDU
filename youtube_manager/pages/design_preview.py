"""Development-only component gallery at /dizajn (registered when APP_DEBUG is on).

Shows every reusable component with sample values so the design system can
be reviewed in both themes and at every breakpoint. Sample values are
clearly fictional and never stored.
"""

from __future__ import annotations

import flet as ft

from i18n import format_compact_number, format_date, format_duration, t, tp
from state.context import use_app
from ui.components import (
    NEWS_COLS,
    card_grid,
    confirm_dialog,
    content_width,
    danger_button,
    empty_state,
    favorite_toggle,
    ghost_button,
    heading,
    loading_state,
    muted,
    news_card,
    page_header,
    paginator,
    primary_button,
    search_field,
    secondary_button,
    section_header,
    status_chip,
    text_field,
    video_card,
)
from ui.theme import Space

_SAMPLE_VIDEOS = [
    ("Kako da rasteš na YouTube-u u 2026. godini", 767, 24_000, "2026-11-28"),
    ("Pet grešaka koje usporavaju tvoj kanal", 492, 9_800, "2026-11-20"),
    ("Analitika: šta znači prosečno vreme gledanja", 915, 5_100, "2026-11-12"),
    ("Montaža za početnike: od snimka do objave", 1_384, 3_300, "2026-11-02"),
]


@ft.component
def DesignPreviewPage() -> ft.Control:
    app = use_app()
    page_number, set_page = ft.use_state(2)
    query, set_query = ft.use_state("")
    favorites, set_favorites = ft.use_state(frozenset({1}))

    def toggle(index: int):
        def handler(_):
            set_favorites(favorites - {index} if index in favorites else favorites | {index})
        return handler

    from datetime import date

    videos = [
        video_card(
            title_text=title_text,
            thumbnail_url=None,
            meta=f"{tp('videos.views', views).replace(str(views), format_compact_number(views))} · {format_date(date.fromisoformat(day))}",
            duration=format_duration(seconds),
            badge=t("common.featured") if i == 0 else None,
            trailing=favorite_toggle(i in favorites, toggle(i)),
            on_click=lambda _: app.toast(t("videos.added_favorite")),
        )
        for i, (title_text, seconds, views, day) in enumerate(_SAMPLE_VIDEOS)
    ]
    news = [
        news_card(title_text="Nova serija o rastu kanala počinje u januaru", image_url=None, label="Najava", excerpt="Svake nedelje novi video o strategiji, analitici i montaži.", meta=format_date(date(2026, 12, 1))),
        news_card(title_text="Hvala vam na 10.000 pratilaca", image_url=None, label="Kanal", excerpt="Kratak osvrt na prvu godinu kanala i planove za sledeću.", meta=format_date(date(2026, 11, 15))),
        news_card(title_text="Kako da predložite temu za video", image_url=None, label="Zajednica", meta=format_date(date(2026, 11, 2))),
    ]
    return content_width(
        ft.Column(
            spacing=Space.XL,
            controls=[
                page_header("Dizajn sistem", "Pregled komponenti sa primerima. Stranica postoji samo u razvojnom režimu.", overline="JutjubAnaliza"),
                section_header(t("home.latest_videos"), t("action.view_all"), lambda _: None),
                card_grid(videos),
                section_header(t("home.latest_news")),
                card_grid(news, NEWS_COLS),
                heading("Dugmad i oznake", 3),
                ft.Row(
                    [
                        primary_button(t("admin.videos.add"), icon=ft.Icons.ADD),
                        secondary_button(t("action.save")),
                        ghost_button(t("action.cancel")),
                        danger_button(
                            t("action.delete"),
                            lambda _: confirm_dialog(app.page, t("lists.delete_confirm_title", name="Za ispit"), t("lists.delete_confirm_body"), lambda: app.toast(t("lists.deleted"))),
                        ),
                        secondary_button("Prikaži obaveštenje", lambda _: app.toast(t("messages.sent"))),
                        secondary_button("Prikaži grešku", lambda _: app.toast(t("auth.invalid_credentials"), error=True)),
                    ],
                    wrap=True,
                    spacing=Space.SM,
                ),
                ft.Row(
                    [
                        status_chip(t("admin.news.status.published"), "success"),
                        status_chip(t("admin.news.status.draft"), "neutral"),
                        status_chip(t("admin.news.status.scheduled"), "warning"),
                        status_chip(t("admin.users.inactive"), "danger"),
                    ],
                    wrap=True,
                ),
                heading("Forme", 3),
                ft.ResponsiveRow(
                    [
                        ft.Container(text_field(t("auth.email"), "ana.petrovic@primer", error=t("validation.email")), col={"xs": 12, "md": 6}),
                        ft.Container(text_field(t("auth.password"), "", password=True), col={"xs": 12, "md": 6}),
                        ft.Container(search_field(query, lambda e: set_query(e.control.value), t("search.placeholder_videos")), col=12),
                        ft.Container(text_field(t("contact.message"), "", multiline=True, min_lines=3), col=12),
                    ],
                    run_spacing=Space.MD,
                ),
                heading("Paginacija", 3),
                paginator(page_number, 9, set_page),
                muted(t("pagination.page_of", page=page_number, pages=9)),
                heading("Stanja", 3),
                ft.ResponsiveRow(
                    [
                        ft.Container(empty_state(t("favorites.empty"), t("favorites.empty_hint"), icon=ft.Icons.FAVORITE_BORDER, action_label=t("favorites.browse"), on_action=lambda _: None), col={"xs": 12, "md": 6}),
                        ft.Container(loading_state(), col={"xs": 12, "md": 6}),
                    ],
                    run_spacing=Space.MD,
                ),
            ],
        )
    )
