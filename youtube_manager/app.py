"""VackoYT entry point.

Run (web, recommended):   flet run --web app.py
Run (desktop window):     flet run app.py
Run (plain Python):       python app.py
"""

from __future__ import annotations

import flet as ft

from config.settings import PROJECT_ROOT, get_settings
from core.exceptions import AuthenticationError
from core.logger import configure_logging, get_logger
from i18n import t
from i18n.formatting import set_timezone
from pages.router import ROUTES, NotFoundRoute
from services.container import get_services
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


async def main(page: ft.Page) -> None:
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

    prefs = ft.SharedPreferences()
    page.services.append(prefs)
    app = AppContext(page=page, state=state, services=get_services(), prefs=prefs)

    async def on_login(e: ft.LoginEvent) -> None:
        if e.error:
            log.warning("Google sign-in failed: %s", e.error)
            app.toast_error(AuthenticationError("auth.google_failed"))
            return
        info = page.auth.user if page.auth else None
        if not info:
            app.toast_error(AuthenticationError("auth.google_failed"))
            return
        try:
            result = await app.run(
                app.services.auth.google_sign_in,
                str(info.get("sub") or info.get("id") or ""),
                info.get("email"),
                bool(info.get("email_verified", False)),
                info.get("name"),
            )
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
            return
        await app.sign_in(result)
        app.toast(t("auth.logged_in"))

    page.on_login = on_login

    await app.restore()
    log.info("Session started (%s)", settings.env)
    page.render(App, app)


if __name__ == "__main__":
    ft.run(main, assets_dir=str(PROJECT_ROOT / "assets"), host=settings.host, port=settings.port)
