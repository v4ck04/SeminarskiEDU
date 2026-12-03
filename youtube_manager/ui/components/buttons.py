"""Button variants. All take an optional icon and an on_click handler."""

from __future__ import annotations

from collections.abc import Callable

import flet as ft

from ui.theme import Radius

Handler = Callable[[ft.Event], object] | None


def primary_button(label: str, on_click: Handler = None, icon: ft.IconData | None = None, **kwargs) -> ft.FilledButton:
    return ft.FilledButton(content=label, icon=icon, on_click=on_click, **kwargs)


def secondary_button(label: str, on_click: Handler = None, icon: ft.IconData | None = None, **kwargs) -> ft.OutlinedButton:
    return ft.OutlinedButton(content=label, icon=icon, on_click=on_click, **kwargs)


def ghost_button(label: str, on_click: Handler = None, icon: ft.IconData | None = None, **kwargs) -> ft.TextButton:
    return ft.TextButton(content=label, icon=icon, on_click=on_click, **kwargs)


def danger_button(label: str, on_click: Handler = None, icon: ft.IconData | None = None, **kwargs) -> ft.FilledButton:
    return ft.FilledButton(
        content=label,
        icon=icon,
        on_click=on_click,
        style=ft.ButtonStyle(
            bgcolor=ft.Colors.ERROR,
            color=ft.Colors.ON_ERROR,
            shape=ft.RoundedRectangleBorder(radius=Radius.SM),
        ),
        **kwargs,
    )


def icon_button(icon: ft.IconData, tooltip: str, on_click: Handler = None, **kwargs) -> ft.IconButton:
    """Icon-only button; the tooltip doubles as the accessible label."""
    return ft.IconButton(icon=icon, tooltip=tooltip, on_click=on_click, **kwargs)
