"""App-wide context passed to every component through `AppCtx`.

Holds the observable state plus UI helpers (navigation, toasts, dialogs)
so pages never reach for globals.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

import flet as ft

from state.app_state import AppState
from ui.theme import apply_theme


@dataclass
class AppContext:
    page: ft.Page
    state: AppState
    services: Any = None  # filled with the service container in later phases
    _on_theme_change: list[Callable[[], None]] = field(default_factory=list)

    # --- navigation --------------------------------------------------------
    def navigate(self, route: str) -> None:
        self.page.navigate(route)

    @property
    def route(self) -> str:
        return self.page.route or "/"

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

    def show_dialog(self, dialog: ft.DialogControl) -> None:
        self.page.show_dialog(dialog)

    def close_dialog(self) -> None:
        self.page.pop_dialog()

    # --- theme -------------------------------------------------------------
    def toggle_theme(self) -> None:
        self.state.dark_mode = not self.state.dark_mode
        apply_theme(self.page, ft.ThemeMode.DARK if self.state.dark_mode else ft.ThemeMode.LIGHT)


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
