"""Public site layout: top bar, routed content, footer, phone bottom navigation."""

from __future__ import annotations

from datetime import date

import flet as ft

from i18n import t
from state.context import AppContext, use_app
from ui.components import avatar, muted, primary_button, secondary_button
from ui.navigation.routes import R
from ui.theme import FONT_DISPLAY, Breakpoint, Radius, Space

MAIN_NAV: list[tuple[str, str, ft.IconData]] = [
    (R.HOME, "nav.home", ft.Icons.HOME_OUTLINED),
    (R.VIDEOS, "nav.videos", ft.Icons.SMART_DISPLAY_OUTLINED),
    (R.NEWS, "nav.news", ft.Icons.NEWSPAPER_OUTLINED),
    (R.ABOUT, "nav.about", ft.Icons.INFO_OUTLINE),
    (R.CONTACT, "nav.contact", ft.Icons.MAIL_OUTLINE),
]


def _is_active(location: str, path: str) -> bool:
    if path == R.HOME:
        return location in ("", "/")
    return location == path or location.startswith(path + "/")


def brand(app: AppContext, size: int = 34) -> ft.Container:
    return ft.Container(
        on_click=lambda _: app.navigate(R.HOME),
        tooltip=t("nav.home"),
        content=ft.Row(
            [
                ft.Image(src="images/logo_small.png", width=size, height=size, border_radius=8),
                ft.Text(t("app.name"), size=19, weight=ft.FontWeight.W_700, font_family=FONT_DISPLAY),
            ],
            spacing=10,
            tight=True,
        ),
    )


def _nav_link(app: AppContext, path: str, key: str, active: bool) -> ft.Container:
    return ft.Container(
        content=ft.Text(
            t(key),
            size=14,
            weight=ft.FontWeight.W_600 if active else ft.FontWeight.W_500,
            color=ft.Colors.ON_SURFACE if active else ft.Colors.ON_SURFACE_VARIANT,
        ),
        padding=ft.Padding.symmetric(horizontal=12, vertical=8),
        border_radius=Radius.SM,
        bgcolor=ft.Colors.SURFACE_CONTAINER_HIGH if active else None,
        on_click=lambda _: app.navigate(path),
        ink=True,
    )


def _theme_button(app: AppContext) -> ft.IconButton:
    return ft.IconButton(
        icon=ft.Icons.LIGHT_MODE_OUTLINED if app.state.dark_mode else ft.Icons.DARK_MODE_OUTLINED,
        tooltip=t("nav.theme_light") if app.state.dark_mode else t("nav.theme_dark"),
        on_click=lambda _: app.toggle_theme(),
    )


def _logout(app: AppContext) -> None:
    async def run() -> None:
        await app.sign_out()
        app.toast(t("auth.logged_out"))
        app.navigate(R.HOME)

    app.page.run_task(run)


def _user_menu(app: AppContext) -> ft.PopupMenuButton:
    user = app.state.user
    assert user is not None

    def item(icon: ft.IconData, key: str, route: str) -> ft.PopupMenuItem:
        return ft.PopupMenuItem(
            content=ft.Row([ft.Icon(icon, size=18), ft.Text(t(key))], spacing=12),
            on_click=lambda _: app.navigate(route),
        )

    items: list[ft.PopupMenuItem] = [
        ft.PopupMenuItem(
            content=ft.Column(
                [ft.Text(user.full_name, weight=ft.FontWeight.W_600), muted(user.email, size=12)],
                spacing=0,
                tight=True,
            ),
            disabled=True,
        ),
        ft.PopupMenuItem(),
        item(ft.Icons.PERSON_OUTLINE, "nav.profile", R.PROFILE),
        item(ft.Icons.FAVORITE_BORDER, "nav.favorites", R.FAVORITES),
        item(ft.Icons.PLAYLIST_PLAY, "nav.lists", R.LISTS),
        item(ft.Icons.CHAT_BUBBLE_OUTLINE, "nav.messages", R.MESSAGES),
        item(ft.Icons.SETTINGS_OUTLINED, "nav.settings", R.SETTINGS),
    ]
    if user.is_admin:
        items += [ft.PopupMenuItem(), item(ft.Icons.DASHBOARD_OUTLINED, "nav.admin", R.ADMIN)]
    items += [
        ft.PopupMenuItem(),
        ft.PopupMenuItem(
            content=ft.Row([ft.Icon(ft.Icons.LOGOUT, size=18), ft.Text(t("nav.logout"))], spacing=12),
            on_click=lambda _: _logout(app),
        ),
    ]
    return ft.PopupMenuButton(
        content=avatar(user.initials, user.avatar_path, radius=17),
        tooltip=t("nav.profile"),
        items=items,
        menu_position=ft.PopupMenuPosition.UNDER,
    )


def _messages_button(app: AppContext) -> ft.Control:
    button = ft.IconButton(
        icon=ft.Icons.CHAT_BUBBLE_OUTLINE,
        tooltip=t("nav.messages"),
        on_click=lambda _: app.navigate(R.MESSAGES),
    )
    unread = app.state.unread_messages
    if unread > 0:
        button.badge = ft.Badge(label=str(unread) if unread < 100 else "99+", bgcolor=ft.Colors.PRIMARY, text_color=ft.Colors.ON_PRIMARY)
    return button


def _compact_menu(app: AppContext, location: str) -> ft.PopupMenuButton:
    items = [
        ft.PopupMenuItem(
            content=ft.Row(
                [
                    ft.Icon(icon, size=18, color=ft.Colors.PRIMARY if _is_active(location, path) else None),
                    ft.Text(t(key), weight=ft.FontWeight.W_600 if _is_active(location, path) else None),
                ],
                spacing=12,
            ),
            on_click=lambda _, p=path: app.navigate(p),
        )
        for path, key, icon in MAIN_NAV
    ]
    if not app.state.is_authenticated:
        items += [
            ft.PopupMenuItem(),
            ft.PopupMenuItem(
                content=ft.Row([ft.Icon(ft.Icons.LOGIN, size=18), ft.Text(t("nav.login"))], spacing=12),
                on_click=lambda _: app.navigate(R.LOGIN),
            ),
            ft.PopupMenuItem(
                content=ft.Row([ft.Icon(ft.Icons.PERSON_ADD_ALT, size=18), ft.Text(t("nav.register"))], spacing=12),
                on_click=lambda _: app.navigate(R.REGISTER),
            ),
        ]
    return ft.PopupMenuButton(icon=ft.Icons.MENU, tooltip=t("nav.menu"), items=items, menu_position=ft.PopupMenuPosition.UNDER)


def top_bar(app: AppContext, location: str) -> ft.Container:
    compact = app.state.is_compact
    right: list[ft.Control] = [_theme_button(app)]
    if app.state.is_authenticated:
        right += [_messages_button(app), _user_menu(app)]
    elif not compact:
        right += [
            secondary_button(t("nav.login"), lambda _: app.navigate(R.LOGIN)),
            primary_button(t("nav.register"), lambda _: app.navigate(R.REGISTER)),
        ]
    if compact:
        right.append(_compact_menu(app, location))

    row: list[ft.Control] = [brand(app)]
    if not compact:
        row.append(
            ft.Row(
                [_nav_link(app, path, key, _is_active(location, path)) for path, key, _ in MAIN_NAV],
                spacing=2,
                expand=True,
                alignment=ft.MainAxisAlignment.CENTER,
            )
        )
    else:
        row.append(ft.Container(expand=True))
    row.append(ft.Row(right, spacing=Space.XS, tight=True))

    return ft.Container(
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.only(bottom=ft.BorderSide(1, ft.Colors.OUTLINE_VARIANT)),
        padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=10),
        alignment=ft.Alignment.CENTER,
        content=ft.Container(
            width=Breakpoint.MAX_CONTENT + 2 * Space.MD,
            content=ft.Row(row, vertical_alignment=ft.CrossAxisAlignment.CENTER, spacing=Space.LG),
        ),
    )


def footer(app: AppContext) -> ft.Container:
    links = [
        ft.TextButton(content=t(key), on_click=lambda _, p=path: app.navigate(p))
        for path, key, _ in MAIN_NAV
    ]
    return ft.Container(
        margin=ft.Margin.only(top=Space.XXL),
        border=ft.Border.only(top=ft.BorderSide(1, ft.Colors.OUTLINE_VARIANT)),
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=Space.XL),
        alignment=ft.Alignment.CENTER,
        content=ft.Container(
            width=Breakpoint.MAX_CONTENT,
            content=ft.ResponsiveRow(
                vertical_alignment=ft.CrossAxisAlignment.CENTER,
                run_spacing=Space.MD,
                controls=[
                    ft.Column([brand(app, 28), muted(t("app.tagline"))], spacing=Space.XS, col={"xs": 12, "md": 5}),
                    # Phones already have the bottom navigation, so the footer stays short there.
                    *([] if app.state.is_phone else
                      [ft.Row(links, wrap=True, spacing=0, col={"xs": 12, "md": 7}, alignment=ft.MainAxisAlignment.END)]),
                    ft.Container(muted(t("app.footer", year=date.today().year), size=12), col=12),
                ],
            ),
        ),
    )


def bottom_nav(app: AppContext, location: str) -> ft.NavigationBar:
    account_route = R.PROFILE if app.state.is_authenticated else R.LOGIN
    destinations = [
        (R.HOME, ft.Icons.HOME_OUTLINED, ft.Icons.HOME, t("nav.home")),
        (R.VIDEOS, ft.Icons.SMART_DISPLAY_OUTLINED, ft.Icons.SMART_DISPLAY, t("nav.videos")),
        (R.NEWS, ft.Icons.NEWSPAPER_OUTLINED, ft.Icons.NEWSPAPER, t("nav.news")),
        (
            account_route,
            ft.Icons.PERSON_OUTLINE,
            ft.Icons.PERSON,
            t("nav.profile") if app.state.is_authenticated else t("nav.login"),
        ),
    ]
    selected = next((i for i, d in enumerate(destinations) if _is_active(location, d[0])), None)
    if selected is None and any(_is_active(location, r) for r in (R.FAVORITES, R.LISTS, R.MESSAGES)):
        selected = len(destinations) - 1  # personal pages live under the account tab

    def on_change(e: ft.Event) -> None:
        app.navigate(destinations[int(e.control.selected_index)][0])

    return ft.NavigationBar(
        selected_index=selected if selected is not None else 0,
        on_change=on_change,
        destinations=[
            ft.NavigationBarDestination(icon=icon, selected_icon=sel, label=label) for _, icon, sel, label in destinations
        ],
        height=64,
    )


TOP_BAR_HEIGHT = 61
BOTTOM_NAV_HEIGHT = 64
# Approximate footer height including its top margin; keeps the footer at the bottom of short pages.
FOOTER_HEIGHT = {"phone": 190, "other": 200}


def public_frame(app: AppContext, location: str, page_content: ft.Control) -> ft.Column:
    phone = app.state.is_phone
    chrome = TOP_BAR_HEIGHT + (BOTTOM_NAV_HEIGHT if phone else 0) + FOOTER_HEIGHT["phone" if phone else "other"]
    content = ft.Column(
        expand=True,
        scroll=ft.ScrollMode.AUTO,
        spacing=0,
        controls=[ft.Container(page_content, min_height=max(0, app.state.height - chrome)), footer(app)],
    )
    controls: list[ft.Control] = [top_bar(app, location), content]
    if phone:
        controls.append(bottom_nav(app, location))
    return ft.Column(controls, expand=True, spacing=0)


@ft.component
def PublicShell() -> ft.Control:
    app = use_app()
    location = ft.use_route_location() or R.HOME
    ft.use_effect(app.close_all_dialogs, [location])
    return public_frame(app, location, ft.use_route_outlet())
