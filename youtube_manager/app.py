"""VackoYT entry point.

Run (web, recommended):   flet run --web app.py
Run (desktop window):     flet run app.py
Run (plain Python):       python app.py
"""

from __future__ import annotations

import flet as ft

from config.settings import PROJECT_ROOT, get_settings
from core.logger import configure_logging, get_logger
from i18n.formatting import set_timezone
from pages.router import ROUTES, NotFoundRoute
from state.app_state import AppState
from state.context import AppContext, provide_app
from ui.theme import apply_theme

settings = get_settings()
configure_logging(settings.debug)
set_timezone(settings.timezone)
log = get_logger("app")

SERBIAN = ft.Locale("sr", "RS", "Latn")


@ft.component
def App(app: AppContext) -> ft.Control:
    return provide_app(app, lambda: ft.Router(ROUTES, not_found=NotFoundRoute))


def main(page: ft.Page) -> None:
    page.title = settings.app_name
    page.padding = 0
    page.spacing = 0
    page.locale_configuration = ft.LocaleConfiguration(supported_locales=[SERBIAN], current_locale=SERBIAN)

    state = AppState(dark_mode=True, width=page.width or 1280)
    apply_theme(page, ft.ThemeMode.DARK)

    def on_resize(e: ft.PageResizeEvent) -> None:
        # Only cross-breakpoint changes matter; avoid re-rendering on every pixel.
        if abs((state.width or 0) - e.width) >= 8:
            state.width = e.width

    page.on_resize = on_resize

    app = AppContext(page=page, state=state)
    log.info("Session started (%s)", settings.env)
    page.render(App, app)


if __name__ == "__main__":
    ft.run(main, assets_dir=str(PROJECT_ROOT / "assets"), host=settings.host, port=settings.port)
