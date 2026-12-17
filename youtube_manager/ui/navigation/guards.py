"""Route guards.

`require_user(Page)` and `require_admin(Page)` wrap a page component. Access
checks run on every render against the current session, so a user who logs
out or loses the admin role is blocked immediately. Services perform their
own permission checks as well; guards only control what is rendered.
"""

from __future__ import annotations

from collections.abc import Callable

import flet as ft

from i18n import t
from state.context import use_app
from ui.components import content_width, empty_state, primary_button, secondary_button
from ui.navigation.routes import R


@ft.component
def LoginRequired() -> ft.Control:
    app = use_app()
    location = ft.use_route_location() or R.HOME
    return content_width(
        ft.Column(
            [
                empty_state(t("auth.login_required"), icon=ft.Icons.LOCK_OUTLINE),
                ft.Row(
                    [
                        primary_button(t("nav.login"), lambda _: app.navigate(R.login_next(location))),
                        secondary_button(t("nav.register"), lambda _: app.navigate(R.REGISTER)),
                    ],
                    alignment=ft.MainAxisAlignment.CENTER,
                    wrap=True,
                ),
            ],
            spacing=16,
            horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
        )
    )


@ft.component
def AccessDenied() -> ft.Control:
    app = use_app()
    return content_width(
        ft.Column(
            [
                empty_state(t("errors.admin_only"), icon=ft.Icons.BLOCK),
                ft.Row([primary_button(t("errors.go_home"), lambda _: app.navigate(R.HOME))], alignment=ft.MainAxisAlignment.CENTER),
            ],
            spacing=16,
            horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
        )
    )


def require_user(page_component: Callable[..., ft.Control]) -> Callable[..., ft.Control]:
    @ft.component
    def Guarded() -> ft.Control:
        app = use_app()
        if not app.state.is_authenticated:
            return LoginRequired()
        return page_component()

    Guarded.__name__ = f"User_{page_component.__name__}"
    return Guarded


def require_admin(page_component: Callable[..., ft.Control]) -> Callable[..., ft.Control]:
    @ft.component
    def Guarded() -> ft.Control:
        app = use_app()
        if not app.state.is_authenticated:
            return LoginRequired()
        if not app.state.is_admin:
            return AccessDenied()
        return page_component()

    Guarded.__name__ = f"Admin_{page_component.__name__}"
    return Guarded
