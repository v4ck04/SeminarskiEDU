"""Administrator layout: side rail on desktop, menu bar on phones.

The whole admin route tree is mounted under this layout, so the admin check
here protects every admin page.
"""

from __future__ import annotations

import flet as ft

from i18n import t
from state.context import AppContext, use_app
from ui.components import avatar, count_badge, muted
from ui.layouts.public_shell import _theme_button, brand, public_frame
from ui.navigation.guards import AccessDenied, LoginRequired
from ui.navigation.routes import R
from ui.theme import Radius, Space

ADMIN_NAV: list[tuple[str | None, list[tuple[str, str, ft.IconData]]]] = [
    (None, [(R.ADMIN, "admin.nav.dashboard", ft.Icons.DASHBOARD_OUTLINED)]),
    (
        "admin.nav.section_content",
        [
            (R.ADMIN_VIDEOS, "admin.nav.videos", ft.Icons.VIDEO_LIBRARY_OUTLINED),
            (R.ADMIN_NEWS, "admin.nav.news", ft.Icons.ARTICLE_OUTLINED),
            (R.ADMIN_CATEGORIES, "admin.nav.categories", ft.Icons.LABEL_OUTLINE),
            (R.ADMIN_YOUTUBE, "admin.nav.youtube", ft.Icons.SYNC),
        ],
    ),
    (
        "admin.nav.section_community",
        [
            (R.ADMIN_USERS, "admin.nav.users", ft.Icons.GROUP_OUTLINED),
            (R.ADMIN_MESSAGES, "admin.nav.messages", ft.Icons.CHAT_BUBBLE_OUTLINE),
            (R.ADMIN_CONTACTS, "admin.nav.contacts", ft.Icons.MAIL_OUTLINE),
        ],
    ),
]


def _active(location: str, path: str) -> bool:
    if path == R.ADMIN:
        return location in (R.ADMIN, R.ADMIN + "/")
    return location == path or location.startswith(path + "/")


def _badge_for(app: AppContext, path: str) -> int:
    if path == R.ADMIN_MESSAGES:
        return app.state.unread_messages
    if path == R.ADMIN_CONTACTS:
        return app.state.new_contacts
    return 0


def _rail_item(app: AppContext, path: str, key: str, icon: ft.IconData, active: bool) -> ft.Container:
    badge = count_badge(_badge_for(app, path))
    row: list[ft.Control] = [
        ft.Icon(icon, size=19, color=ft.Colors.PRIMARY if active else ft.Colors.ON_SURFACE_VARIANT),
        ft.Text(
            t(key),
            size=13.5,
            expand=True,
            weight=ft.FontWeight.W_600 if active else ft.FontWeight.W_500,
            color=ft.Colors.ON_SURFACE if active else ft.Colors.ON_SURFACE_VARIANT,
        ),
    ]
    if badge:
        row.append(badge)
    return ft.Container(
        content=ft.Row(row, spacing=12),
        padding=ft.Padding.symmetric(horizontal=12, vertical=10),
        border_radius=Radius.SM,
        bgcolor=ft.Colors.SURFACE_CONTAINER_HIGH if active else None,
        on_click=lambda _: app.navigate(path),
        ink=True,
    )


def _rail(app: AppContext, location: str) -> ft.Container:
    items: list[ft.Control] = [ft.Container(brand(app, 30), padding=ft.Padding.only(left=8, bottom=Space.MD, top=4))]
    for section, entries in ADMIN_NAV:
        if section:
            items.append(
                ft.Container(
                    ft.Text(t(section).upper(), size=10.5, weight=ft.FontWeight.W_700, color=ft.Colors.ON_SURFACE_VARIANT, style=ft.TextStyle(letter_spacing=1.2)),
                    padding=ft.Padding.only(left=12, top=Space.MD, bottom=4),
                )
            )
        items += [_rail_item(app, path, key, icon, _active(location, path)) for path, key, icon in entries]
    items.append(ft.Container(expand=True))
    items.append(
        ft.Container(
            content=ft.Row([ft.Icon(ft.Icons.ARROW_BACK, size=18), ft.Text(t("admin.nav.back_to_site"), size=13.5)], spacing=12),
            padding=ft.Padding.symmetric(horizontal=12, vertical=10),
            border_radius=Radius.SM,
            on_click=lambda _: app.navigate(R.HOME),
            ink=True,
        )
    )
    return ft.Container(
        width=268,
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.only(right=ft.BorderSide(1, ft.Colors.OUTLINE_VARIANT)),
        padding=Space.SM,
        content=ft.Column(items, spacing=2, scroll=ft.ScrollMode.AUTO),
    )


def _compact_bar(app: AppContext, location: str) -> ft.Container:
    menu_items: list[ft.PopupMenuItem] = []
    for _section, entries in ADMIN_NAV:
        for path, key, icon in entries:
            menu_items.append(
                ft.PopupMenuItem(
                    content=ft.Row([ft.Icon(icon, size=18, color=ft.Colors.PRIMARY if _active(location, path) else None), ft.Text(t(key))], spacing=12),
                    on_click=lambda _, p=path: app.navigate(p),
                )
            )
    menu_items += [
        ft.PopupMenuItem(),
        ft.PopupMenuItem(
            content=ft.Row([ft.Icon(ft.Icons.ARROW_BACK, size=18), ft.Text(t("admin.nav.back_to_site"))], spacing=12),
            on_click=lambda _: app.navigate(R.HOME),
        ),
    ]
    return ft.Container(
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.only(bottom=ft.BorderSide(1, ft.Colors.OUTLINE_VARIANT)),
        padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=8),
        content=ft.Row(
            [
                brand(app, 28),
                ft.Container(expand=True),
                _theme_button(app),
                ft.PopupMenuButton(icon=ft.Icons.MENU, tooltip=t("nav.menu"), items=menu_items, menu_position=ft.PopupMenuPosition.UNDER),
            ],
            vertical_alignment=ft.CrossAxisAlignment.CENTER,
        ),
    )


def _admin_header(app: AppContext) -> ft.Container:
    user = app.state.user
    assert user is not None
    return ft.Container(
        padding=ft.Padding.symmetric(horizontal=Space.LG, vertical=10),
        border=ft.Border.only(bottom=ft.BorderSide(1, ft.Colors.OUTLINE_VARIANT)),
        content=ft.Row(
            [
                ft.Container(expand=True),
                _theme_button(app),
                avatar(user.initials, user.avatar_path, radius=16),
                ft.Column([ft.Text(user.full_name, size=13, weight=ft.FontWeight.W_600), muted(t("admin.users.role.admin"), size=11.5)], spacing=0, tight=True),
            ],
            spacing=Space.SM,
            vertical_alignment=ft.CrossAxisAlignment.CENTER,
        ),
    )


@ft.component
def AdminShell() -> ft.Control:
    app = use_app()
    location = ft.use_route_location() or R.ADMIN
    ft.use_effect(app.close_all_dialogs, [location])
    outlet = ft.use_route_outlet()

    if not app.state.is_authenticated:
        return public_frame(app, location, LoginRequired())
    if not app.state.is_admin:
        return public_frame(app, location, AccessDenied())

    body = ft.Column(
        [ft.Container(outlet, padding=ft.Padding.symmetric(horizontal=Space.LG if not app.state.is_phone else Space.MD, vertical=Space.LG))],
        expand=True,
        scroll=ft.ScrollMode.AUTO,
    )
    if app.state.is_compact:
        return ft.Column([_compact_bar(app, location), body], expand=True, spacing=0)
    return ft.Row(
        [_rail(app, location), ft.Column([_admin_header(app), body], expand=True, spacing=0)],
        expand=True,
        spacing=0,
        vertical_alignment=ft.CrossAxisAlignment.STRETCH,
    )
