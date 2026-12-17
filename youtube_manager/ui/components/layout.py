"""Page structure helpers: centered content width, page and section headers, grids."""

from __future__ import annotations

from collections.abc import Callable, Sequence

import flet as ft

from ui.components.typography import eyebrow, heading, muted
from ui.theme import Breakpoint, Space


def content_width(content: ft.Control, padding_v: int = Space.XL) -> ft.Container:
    """Center content and cap it at MAX_CONTENT; side gutters shrink on phones."""
    return ft.Container(
        alignment=ft.Alignment.TOP_CENTER,
        padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=padding_v),
        content=ft.Container(content=content, width=Breakpoint.MAX_CONTENT),
    )


def page_header(
    title_text: str,
    subtitle: str | None = None,
    actions: Sequence[ft.Control] | None = None,
    overline: str | None = None,
) -> ft.Control:
    text_col: list[ft.Control] = []
    if overline:
        text_col.append(eyebrow(overline))
    text_col.append(heading(title_text, 1))
    if subtitle:
        text_col.append(muted(subtitle, size=15))
    left = ft.Column(text_col, spacing=6, tight=True)
    if not actions:
        return left
    return ft.ResponsiveRow(
        vertical_alignment=ft.CrossAxisAlignment.END,
        run_spacing=Space.SM,
        controls=[
            ft.Container(left, col={"xs": 12, "md": 7}),
            ft.Container(
                ft.Row(list(actions), spacing=Space.XS, wrap=True, alignment=ft.MainAxisAlignment.END),
                col={"xs": 12, "md": 5},
            ),
        ],
    )


def section_header(title_text: str, link_label: str | None = None, on_link: Callable | None = None) -> ft.Row:
    controls: list[ft.Control] = [heading(title_text, 3, expand=True)]
    if link_label and on_link:
        controls.append(
            ft.TextButton(
                content=ft.Row(
                    [ft.Text(link_label, size=13, weight=ft.FontWeight.W_600), ft.Icon(ft.Icons.ARROW_FORWARD, size=16)],
                    spacing=4,
                    tight=True,
                ),
                on_click=on_link,
            )
        )
    return ft.Row(controls, vertical_alignment=ft.CrossAxisAlignment.CENTER)


CARD_COLS = {"xs": 12, "sm": 6, "md": 4, "xl": 3}
NEWS_COLS = {"xs": 12, "md": 6, "lg": 4}


def card_grid(cards: Sequence[ft.Control], cols: dict | None = None) -> ft.ResponsiveRow:
    """Responsive grid: 1 column on phones up to 4 on wide screens."""
    cols = cols or CARD_COLS
    return ft.ResponsiveRow(
        spacing=Space.MD,
        run_spacing=Space.LG,
        controls=[ft.Container(card, col=cols) for card in cards],
    )


def divider() -> ft.Divider:
    return ft.Divider(height=1, thickness=1, color=ft.Colors.OUTLINE_VARIANT)
