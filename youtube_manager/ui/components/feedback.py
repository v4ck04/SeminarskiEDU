"""Loading, empty, error and status components plus the confirm dialog."""

from __future__ import annotations

from collections.abc import Callable

import flet as ft

from i18n import t
from ui.components.buttons import danger_button, ghost_button, primary_button, secondary_button
from ui.components.typography import muted, title
from ui.theme import Radius, Space


def empty_state(
    message: str,
    hint: str | None = None,
    icon: ft.IconData = ft.Icons.INBOX_OUTLINED,
    action_label: str | None = None,
    on_action: Callable | None = None,
) -> ft.Container:
    controls: list[ft.Control] = [
        ft.Container(
            content=ft.Icon(icon, size=28, color=ft.Colors.PRIMARY),
            width=56,
            height=56,
            border_radius=Radius.PILL,
            bgcolor=ft.Colors.PRIMARY_CONTAINER,
            alignment=ft.Alignment.CENTER,
        ),
        title(message, text_align=ft.TextAlign.CENTER),
    ]
    if hint:
        controls.append(muted(hint, size=14, text_align=ft.TextAlign.CENTER))
    if action_label and on_action:
        controls.append(ft.Container(secondary_button(action_label, on_action), margin=ft.Margin.only(top=Space.XS)))
    return ft.Container(
        padding=ft.Padding.symmetric(horizontal=Space.LG, vertical=Space.XXL),
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        border_radius=Radius.MD,
        alignment=ft.Alignment.CENTER,
        content=ft.Column(
            controls,
            spacing=Space.XS,
            horizontal_alignment=ft.CrossAxisAlignment.CENTER,
            tight=True,
        ),
    )


def loading_state(message: str | None = None) -> ft.Container:
    return ft.Container(
        padding=Space.XXL,
        alignment=ft.Alignment.CENTER,
        content=ft.Column(
            [ft.ProgressRing(width=26, height=26, stroke_width=2.5), muted(message or t("app.loading"))],
            spacing=Space.SM,
            horizontal_alignment=ft.CrossAxisAlignment.CENTER,
            tight=True,
        ),
    )


def error_state(message: str | None = None, on_retry: Callable | None = None) -> ft.Container:
    controls: list[ft.Control] = [
        ft.Icon(ft.Icons.ERROR_OUTLINE, size=32, color=ft.Colors.ERROR),
        title(message or t("errors.generic"), text_align=ft.TextAlign.CENTER),
    ]
    if on_retry:
        controls.append(secondary_button(t("action.retry"), on_retry, icon=ft.Icons.REFRESH))
    return ft.Container(
        padding=Space.XXL,
        alignment=ft.Alignment.CENTER,
        content=ft.Column(controls, spacing=Space.SM, horizontal_alignment=ft.CrossAxisAlignment.CENTER, tight=True),
    )


_CHIP_STYLES = {
    "success": (ft.Colors.PRIMARY_CONTAINER, ft.Colors.ON_PRIMARY_CONTAINER),
    "warning": (ft.Colors.TERTIARY_CONTAINER, ft.Colors.TERTIARY),
    "danger": (ft.Colors.ERROR_CONTAINER, ft.Colors.ON_ERROR_CONTAINER),
    "neutral": (ft.Colors.SURFACE_CONTAINER_HIGHEST, ft.Colors.ON_SURFACE_VARIANT),
}


def status_chip(label: str, tone: str = "neutral") -> ft.Container:
    bg, fg = _CHIP_STYLES.get(tone, _CHIP_STYLES["neutral"])
    return ft.Container(
        content=ft.Text(label, size=11.5, weight=ft.FontWeight.W_600, color=fg),
        bgcolor=bg,
        padding=ft.Padding.symmetric(horizontal=9, vertical=3),
        border_radius=Radius.PILL,
    )


def count_badge(count: int) -> ft.Container | None:
    if count <= 0:
        return None
    return ft.Container(
        content=ft.Text("99+" if count > 99 else str(count), size=11, weight=ft.FontWeight.W_700, color=ft.Colors.ON_PRIMARY),
        bgcolor=ft.Colors.PRIMARY,
        padding=ft.Padding.symmetric(horizontal=7, vertical=1),
        border_radius=Radius.PILL,
    )


def confirm_dialog(
    page: ft.Page,
    title_text: str,
    body_text: str,
    on_confirm: Callable[[], object],
    confirm_label: str | None = None,
    danger: bool = True,
) -> None:
    """Show a modal confirmation; `on_confirm` runs only after the user agrees."""

    def close(_=None):
        page.pop_dialog()

    def confirm(_):
        page.pop_dialog()
        on_confirm()

    label = confirm_label or (t("action.delete") if danger else t("action.confirm"))
    page.show_dialog(
        ft.AlertDialog(
            modal=True,
            title=ft.Text(title_text),
            content=ft.Text(body_text, width=420),
            actions=[
                ghost_button(t("action.cancel"), close),
                danger_button(label, confirm) if danger else primary_button(label, confirm),
            ],
            actions_alignment=ft.MainAxisAlignment.END,
        )
    )
