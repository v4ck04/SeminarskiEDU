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

from core.exceptions import AppError, ValidationError
from core.logger import get_logger
from i18n import t
from services.container import Services
from services.dto import AuthResult, SessionUser
from state.app_state import AppState
from ui.navigation.routes import R
from ui.theme import apply_theme

SESSION_KEY = "vackoyt.session"
POLL_SECONDS = 20
THEME_KEY = "vackoyt.theme"

log = get_logger("context")


@dataclass
class AppContext:
    page: ft.Page
    state: AppState
    services: Services
    prefs: ft.SharedPreferences
    clipboard: ft.Clipboard | None = None
    launcher: ft.UrlLauncher | None = None
    file_picker: ft.FilePicker | None = None
    session_token: str | None = None
    closed: bool = False
    oauth_purpose: str | None = None  # "youtube" while an administrator connects the channel
    renderer: Any = None  # Flet renderer of the root component; needed to build component dialogs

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

    def absolute_url(self, route: str) -> str:
        """Shareable absolute link for an app route (APP_PUBLIC_URL wins over the browser's origin)."""
        base = self.services.settings.public_url or getattr(self.page, "url", None) or ""
        base = base.split("?")[0].split("#")[0].rstrip("/")
        # Flet reports the WebSocket address of the session; links need the page's scheme.
        if base.startswith("ws://"):
            base = "http://" + base[5:]
        elif base.startswith("wss://"):
            base = "https://" + base[6:]
        if base.count("/") > 2:  # keep scheme://host[:port] only
            base = "/".join(base.split("/")[:3])
        return f"{base}{route}"

    @property
    def supports_embedded_player(self) -> bool:
        """The WebView player works on web, iOS, Android and macOS (not Windows/Linux desktop)."""
        if self.page.web:
            return True
        return self.page.platform in (ft.PagePlatform.IOS, ft.PagePlatform.ANDROID, ft.PagePlatform.MACOS)

    async def copy(self, text: str, message_key: str = "common.link_copied") -> None:
        try:
            if self.clipboard is not None:
                await self.clipboard.set(text)
                self.toast(t(message_key))
                return
        except Exception:  # noqa: BLE001
            log.debug("Clipboard unavailable")
        self.toast(t("errors.generic"), error=True)

    async def pick_images(self, multiple: bool = False) -> list[bytes]:
        """Let the user choose image files; returns their contents (empty if cancelled)."""
        if self.file_picker is None:
            return []
        from services.media_service import ALLOWED_EXTENSIONS

        files = await self.file_picker.pick_files(
            allow_multiple=multiple,
            file_type=ft.FilePickerFileType.CUSTOM,
            allowed_extensions=ALLOWED_EXTENSIONS,
            with_data=True,
        )
        result: list[bytes] = []
        for file in files or []:
            if file.size > self.services.settings.max_upload_bytes:
                raise ValidationError({"image": "validation.file_size"})
            if file.bytes is not None:
                result.append(file.bytes)
            elif file.path:  # desktop pickers may return a path instead of data
                with open(file.path, "rb") as handle:
                    result.append(handle.read())
        return result

    async def open_url(self, url: str) -> None:
        if self.launcher is not None:
            await self.launcher.launch_url(url)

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

    def show_dialog(self, dialog: ft.DialogControl | Callable[[], ft.DialogControl]) -> None:
        """Open a dialog. Pass a builder (a function returning the dialog) when its content is an
        @ft.component: components can only be created while a renderer is active, and event
        handlers run outside of it, so the builder is run inside the root renderer."""
        if callable(dialog) and not isinstance(dialog, ft.DialogControl):
            dialog = self.renderer.render(dialog) if self.renderer is not None else dialog()
        self.page.show_dialog(dialog)

    def close_dialog(self) -> None:
        self.page.pop_dialog()

    def close_all_dialogs(self) -> None:
        """Called on every route change: a dialog belongs to the page that opened it."""
        try:
            while self.page.pop_dialog() is not None:
                pass
        except Exception:  # noqa: BLE001 - nothing to close (or page already gone)
            return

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
        await self.load_user_data()

    # --- per-user data (favorites, badges) -----------------------------------
    async def load_user_data(self) -> None:
        user = self.state.user
        if user is None:
            return
        try:
            self.state.favorite_ids = await self.run(self.services.library.favorite_ids, user.id)
        except Exception:  # noqa: BLE001
            log.debug("Could not load favorites")
        await self.refresh_counts()

    async def refresh_counts(self) -> None:
        """Unread messages (and new contact requests for administrators) for the navigation badges."""
        user = self.state.user
        if user is None:
            return
        try:
            unread = await self.run(self.services.messages.unread_count, user.id)
            contacts = await self.run(self.services.admin.new_contacts_count, user.id) if user.is_admin else 0
        except Exception:  # noqa: BLE001 - e.g. the account was deactivated meanwhile
            return
        if unread != self.state.unread_messages:
            self.state.unread_messages = unread
        if contacts != self.state.new_contacts:
            self.state.new_contacts = contacts

    async def poll(self) -> None:
        """Keep badges fresh while the browser tab is open."""
        while not self.closed:
            await asyncio.sleep(POLL_SECONDS)
            if not self.closed:
                await self.refresh_counts()

    async def toggle_favorite(self, video_id: int) -> None:
        user = self.state.user
        if user is None:
            self.navigate(R.login_next(self.page.route or R.HOME))
            return
        try:
            now_favorite = await self.run(self.services.library.toggle_favorite, user.id, video_id)
        except Exception as exc:  # noqa: BLE001
            self.toast_error(exc)
            return
        ids = set(self.state.favorite_ids)
        if now_favorite:
            ids.add(video_id)
        else:
            ids.discard(video_id)
        self.state.favorite_ids = ids
        self.toast(t("favorites.added") if now_favorite else t("favorites.removed"))

    async def sign_out(self) -> None:
        token, self.session_token = self.session_token, None
        self.state.user = None
        self.state.unread_messages = 0
        self.state.new_contacts = 0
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
                await self.load_user_data()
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
