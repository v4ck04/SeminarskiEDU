"""VackoYT entry point.

Run (web, recommended):   flet run --web app.py
Run (desktop window):     flet run app.py
Run (plain Python):       python app.py

Phase 1 renders the branded start screen; the router, layouts and pages are
wired in phase 2.
"""

from __future__ import annotations

import flet as ft

from config.settings import PROJECT_ROOT, get_settings
from core.logger import configure_logging, get_logger
from i18n import t
from i18n.formatting import set_timezone

settings = get_settings()
configure_logging(settings.debug)
set_timezone(settings.timezone)
log = get_logger("app")


@ft.component
def StartScreen() -> ft.Control:
    return ft.Container(
        expand=True,
        alignment=ft.Alignment.CENTER,
        content=ft.Column(
            horizontal_alignment=ft.CrossAxisAlignment.CENTER,
            alignment=ft.MainAxisAlignment.CENTER,
            spacing=16,
            controls=[
                ft.Image(src="images/logo.png", width=120, height=120),
                ft.Text(t("app.name"), size=32, weight=ft.FontWeight.W_700, font_family="Sora"),
                ft.Text(t("app.tagline"), size=15, text_align=ft.TextAlign.CENTER),
                ft.ProgressRing(width=22, height=22, stroke_width=2.5),
                ft.Text(t("app.starting"), size=13),
            ],
        ),
    )


def main(page: ft.Page) -> None:
    page.title = settings.app_name
    page.locale_configuration = ft.LocaleConfiguration(
        supported_locales=[ft.Locale("sr", "RS", "Latn")],
        current_locale=ft.Locale("sr", "RS", "Latn"),
    )
    page.fonts = {"Sora": "fonts/Sora.ttf", "Inter": "fonts/Inter.ttf"}
    page.theme = ft.Theme(font_family="Inter", color_scheme_seed="#34D98E")
    page.dark_theme = ft.Theme(font_family="Inter", color_scheme_seed="#34D98E")
    page.theme_mode = ft.ThemeMode.DARK
    log.info("Starting %s (%s)", settings.app_name, settings.env)
    page.render(StartScreen)


if __name__ == "__main__":
    ft.run(main, assets_dir=str(PROJECT_ROOT / "assets"), host=settings.host, port=settings.port)
