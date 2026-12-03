"""Form inputs, search field and paginator."""

from __future__ import annotations

from collections.abc import Callable

import flet as ft

from i18n import t
from ui.theme import Radius, Space


def text_field(
    label: str,
    value: str = "",
    on_change: Callable | None = None,
    error: str | None = None,
    hint: str | None = None,
    password: bool = False,
    multiline: bool = False,
    min_lines: int = 1,
    max_length: int | None = None,
    keyboard: ft.KeyboardType | None = None,
    on_submit: Callable | None = None,
    autofocus: bool = False,
    **kwargs,
) -> ft.TextField:
    """Labelled text field. `error` (an already-translated message) shows under the field."""
    return ft.TextField(
        label=label,
        value=value,
        on_change=on_change,
        error=error,
        hint_text=hint,
        password=password,
        can_reveal_password=password,
        multiline=multiline,
        min_lines=min_lines if multiline else None,
        max_lines=None if multiline else 1,
        max_length=max_length,
        keyboard_type=keyboard,
        on_submit=on_submit,
        autofocus=autofocus,
        border_radius=Radius.SM,
        **kwargs,
    )


def search_field(value: str, on_change: Callable, placeholder: str, on_submit: Callable | None = None, **kwargs) -> ft.TextField:
    return ft.TextField(
        value=value,
        on_change=on_change,
        on_submit=on_submit,
        hint_text=placeholder,
        prefix_icon=ft.Icons.SEARCH,
        border_radius=Radius.SM,
        dense=True,
        content_padding=ft.Padding.symmetric(horizontal=12, vertical=12),
        **kwargs,
    )


def paginator(page_number: int, total_pages: int, on_change: Callable[[int], None]) -> ft.Control:
    """Numbered pagination with previous/next; hidden when there is one page."""
    if total_pages <= 1:
        return ft.Container()

    def go(target: int):
        return lambda _e: on_change(target)

    # Window of page numbers around the current page.
    window = sorted({1, total_pages, *range(max(1, page_number - 1), min(total_pages, page_number + 1) + 1)})
    items: list[ft.Control] = [
        ft.TextButton(
            content=t("pagination.previous"),
            icon=ft.Icons.CHEVRON_LEFT,
            disabled=page_number <= 1,
            on_click=go(page_number - 1),
        )
    ]
    previous = 0
    for number in window:
        if number - previous > 1:
            items.append(ft.Text("…", color=ft.Colors.ON_SURFACE_VARIANT))
        selected = number == page_number
        items.append(
            ft.Container(
                content=ft.Text(str(number), weight=ft.FontWeight.W_600 if selected else None),
                width=38,
                height=38,
                alignment=ft.Alignment.CENTER,
                border_radius=Radius.SM,
                bgcolor=ft.Colors.PRIMARY_CONTAINER if selected else None,
                border=ft.Border.all(1, ft.Colors.PRIMARY if selected else ft.Colors.OUTLINE_VARIANT),
                on_click=None if selected else go(number),
                tooltip=t("pagination.page_of", page=number, pages=total_pages),
            )
        )
        previous = number
    items.append(
        ft.TextButton(
            content=ft.Row([ft.Text(t("pagination.next")), ft.Icon(ft.Icons.CHEVRON_RIGHT, size=18)], spacing=4, tight=True),
            disabled=page_number >= total_pages,
            on_click=go(page_number + 1),
        )
    )
    return ft.Row(items, spacing=Space.XXS, alignment=ft.MainAxisAlignment.CENTER, wrap=True)


def dropdown(label: str, value: str | None, options: list[tuple[str, str]], on_change: Callable, **kwargs) -> ft.Dropdown:
    """`options` is a list of (key, translated label)."""
    return ft.Dropdown(
        label=label,
        value=value,
        options=[ft.DropdownOption(key=k, text=v) for k, v in options],
        on_select=on_change,
        border_radius=Radius.SM,
        **kwargs,
    )
