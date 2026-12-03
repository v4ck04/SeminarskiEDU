"""App-wide context passed to every component through `AppCtx`.

Holds the observable state, the service container and UI helpers
(navigation, toasts, dialogs, session persistence) so pages never reach for
globals.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

import flet as ft

from core.exceptions import AppError
from core.logger import get_logger
from i18n import t
from services.container import Services
from services.dto import AuthResult, SessionUser
from state.app_state import AppState
from ui.theme import apply_theme

SESSION_KEY = "vackoyt.session"
THEME_KEY = "vackoyt.theme"

log = get_logger("context")


@dataclass
class AppContext:
    page: ft.Page
    state: AppState
    services: Services
    prefs: ft.SharedPreferences
    session_token: str | None = None

    # --- navigation --------------------------------------------------------
    def navigate(self, route: str) -> None:
        self.page.navigate(route)

    @property
    def route(self) -> str:
        return self.page.route or "/"

    def query(self, key: str) -> str | None:
        try:
            value = self.page.query.get(key)
        except Exception:  # noqa: BLE001 - missing query string
            return None
        return value or None

    # --- feedback ----------------------------------------------------------
    def toast(self, message: str, *, error: bool = False) -> None:
        self.page.show_dialog(
            ft.SnackBar(
                content=ft.Row(
                    spacing=10,
                    controls=[
                        ft.Icon(
                            ft.Icons.ERROR_OUTLINE if error else ft.Icons.CHECK_CIRCLE_OUTLINE,
                            color=ft.Colors.ERROR if error else ft.Colors.PRIMARY,
                            size=20,
                        ),
                        ft.Text(message, expand=True),
                    ],
                ),
                duration=ft.Duration(seconds=4),
                show_close_icon=True,
            )
        )

    def toast_error(self, exc: Exception) -> None:
        if isinstance(exc, AppError):
            self.toast(t(exc.message_key, **exc.params), error=True)
        else:
            log.exception("Unexpected error", exc_info=exc)
            self.toast(t("errors.generic"), error=True)

    def show_dialog(self, dialog: ft.DialogControl) -> None:
        self.page.show_dialog(dialog)

    def close_dialog(self) -> None:
        self.page.pop_dialog()

    # --- background work ---------------------------------------------------
    async def run(self, fn: Callable[..., Any], *args: Any, **kwargs: Any) -> Any:
        """Run a blocking service call off the UI event loop."""
        return await asyncio.to_thread(fn, *args, **kwargs)

    # --- theme -------------------------------------------------------------
    def toggle_theme(self) -> None:
        self.state.dark_mode = not self.state.dark_mode
        apply_theme(self.page, ft.ThemeMode.DARK if self.state.dark_mode else ft.ThemeMode.LIGHT)
        self.page.run_task(self._save_pref, THEME_KEY, "dark" if self.state.dark_mode else "light")

    async def _save_pref(self, key: str, value: str) -> None:
        try:
            await self.prefs.set(key, value)
        except Exception:  # noqa: BLE001 - storage can be unavailable (private mode)
            log.debug("Could not store preference %s", key)

    # --- session -----------------------------------------------------------
    async def sign_in(self, result: AuthResult) -> None:
        self.session_token = result.token
        self.state.user = result.user
        try:
            await self.prefs.set(SESSION_KEY, result.token)
        except Exception:  # noqa: BLE001
            log.debug("Could not persist session token")

    async def sign_out(self) -> None:
        token, self.session_token = self.session_token, None
        self.state.user = None
        self.state.unread_messages = 0
        self.state.favorite_ids = set()
        try:
            await self.prefs.remove(SESSION_KEY)
        except Exception:  # noqa: BLE001
            pass
        if token:
            await self.run(self.services.auth.logout, token)

    async def restore(self) -> None:
        """Restore theme and session from browser storage at startup."""
        try:
            theme = await self.prefs.get(THEME_KEY)
            token = await self.prefs.get(SESSION_KEY)
        except Exception:  # noqa: BLE001
            theme, token = None, None
        if theme in ("dark", "light") and (theme == "dark") != self.state.dark_mode:
            self.toggle_theme()
        if isinstance(token, str) and token:
            user = await self.run(self.services.auth.resolve_session, token)
            if user:
                self.session_token = token
                self.state.user = user
            else:
                await self.prefs.remove(SESSION_KEY)

    def update_user(self, user: SessionUser) -> None:
        self.state.user = user


AppCtx = ft.create_context(None)
# The observable AppState is provided through its own context: Flet subscribes a
# component to a context value only when that value itself is observable.
StateCtx = ft.create_context(None)


def provide_app(app: AppContext, render: Callable[[], ft.Control]) -> ft.Control:
    return AppCtx(app, lambda: StateCtx(app.state, render))


def use_app() -> AppContext:
    """Hook: the current AppContext. Also subscribes the caller to AppState changes."""
    ctx = ft.use_context(AppCtx)
    if ctx is None:
        raise RuntimeError("use_app() called outside of AppCtx provider")
    ft.use_context(StateCtx)
    return ctx
