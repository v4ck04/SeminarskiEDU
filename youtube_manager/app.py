"""JutjubAnaliza entry point.

Run (web, recommended):   python app.py            -> http://127.0.0.1:8550
Run (desktop window):     python app.py --desktop

The web server is Flet's ASGI app behind `core.asgi.EmbedFriendlyHeaders`
(required for the embedded YouTube player), served by uvicorn.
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
from services.youtube_service import start_background_sync
from state.app_state import AppState
from state.context import AppContext, provide_app
from ui.navigation.routes import R
from ui.theme import apply_theme

settings = get_settings()
configure_logging(settings.debug)
set_timezone(settings.timezone)
log = get_logger("app")
start_background_sync(get_services().youtube, settings.youtube_sync_hours)

SERBIAN = ft.Locale("sr", "RS", "Latn")


@ft.component
def App(app: AppContext) -> ft.Control:
    from flet.components.utils import current_renderer

    app.renderer = current_renderer()  # used by AppContext.show_dialog for component dialogs
    return provide_app(app, lambda: ft.Router(ROUTES, not_found=NotFoundRoute))


async def main(page: ft.Page) -> None:
    page.title = settings.app_name
    page.padding = 0
    page.spacing = 0
    page.locale_configuration = ft.LocaleConfiguration(supported_locales=[SERBIAN], current_locale=SERBIAN)

    state = AppState(dark_mode=True, width=page.width or 1280, height=page.height or 900)
    apply_theme(page, ft.ThemeMode.DARK)

    def on_resize(e: ft.PageResizeEvent) -> None:
        # Only cross-breakpoint changes matter; avoid re-rendering on every pixel.
        if abs((state.width or 0) - e.width) >= 8:
            state.width = e.width
        if abs((state.height or 0) - e.height) >= 40:  # ignore small changes such as a phone keyboard bar
            state.height = e.height

    page.on_resize = on_resize

    prefs, clipboard, launcher, picker = ft.SharedPreferences(), ft.Clipboard(), ft.UrlLauncher(), ft.FilePicker()
    page.services.extend([prefs, clipboard, launcher, picker])
    app = AppContext(page=page, state=state, services=get_services(), prefs=prefs, clipboard=clipboard, launcher=launcher,
                     file_picker=picker)

    async def on_login(e: ft.LoginEvent) -> None:
        if app.oauth_purpose == "youtube":
            app.oauth_purpose = None
            await connect_youtube(e)
            return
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

    async def connect_youtube(e: ft.LoginEvent) -> None:
        """Second use of Google OAuth: an administrator authorises read-only access to the channel."""
        token = page.auth.token if page.auth and not e.error else None
        refresh = getattr(token, "refresh_token", None)
        user = app.state.user
        if not refresh or user is None:
            log.warning("YouTube authorisation returned no refresh token: %s", e.error)
            app.toast(t("admin.youtube.connect_failed"), error=True)
            return
        try:
            info = await app.run(app.services.youtube.connect, user.id, refresh)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
            return
        app.toast(t("admin.youtube.connected", channel=info.title or ""))
        page.logout()  # the token is stored encrypted on the server; drop the in-page copy
        app.navigate(R.ADMIN_YOUTUBE)

    def on_close(_e) -> None:  # noqa: ANN001
        app.closed = True

    page.on_login = on_login
    page.on_close = on_close

    await app.restore()
    page.run_task(app.poll)
    log.info("Session started (%s)", settings.env)
    page.render(App, app)


def create_web_app():  # noqa: ANN201
    """ASGI application for the browser (also usable with any ASGI server: `uvicorn app:create_web_app --factory`)."""
    import flet_web.fastapi as flet_fastapi

    from core.asgi import EmbedFriendlyHeaders

    return EmbedFriendlyHeaders(
        flet_fastapi.app(
            main,
            assets_dir=str(PROJECT_ROOT / "assets"),
            app_name=settings.app_name,
            app_description=t("app.tagline"),
            secret_key=settings.secret_key,
        )
    )


if __name__ == "__main__":
    import sys

    if "--desktop" in sys.argv:
        ft.run(main, assets_dir=str(PROJECT_ROOT / "assets"))
    else:
        import uvicorn

        log.info("JutjubAnaliza: http://%s:%s", settings.host, settings.port)
        uvicorn.run(create_web_app(), host=settings.host, port=settings.port, log_level="warning")
