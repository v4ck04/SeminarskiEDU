"""Thumbnails, video cards and news cards.

Cards take plain values (not ORM objects) so they can be reused by public
pages, the admin panel and shared lists.
"""

from __future__ import annotations

from collections.abc import Callable

import flet as ft

from i18n import t
from ui.components.typography import eyebrow, muted
from ui.theme import Radius, Space

_FALLBACK_GRADIENT = ft.LinearGradient(
    begin=ft.Alignment.TOP_LEFT,
    end=ft.Alignment.BOTTOM_RIGHT,
    colors=["#1A2436", "#0A0F1A", "#0E3324"],
)


def _fallback(icon: ft.IconData | None) -> ft.Container:
    return ft.Container(
        gradient=_FALLBACK_GRADIENT,
        alignment=ft.Alignment.CENTER,
        content=ft.Icon(icon, color="#5BE3A4", size=34, opacity=0.8) if icon else None,
    )


def thumbnail(
    src: str | None,
    *,
    duration: str | None = None,
    badge: str | None = None,
    play_icon: bool = True,
    radius: int = Radius.MD,
    aspect_ratio: float = 16 / 9,
) -> ft.Container:
    """16:9 image with duration and badge overlays; gradient fallback if missing/broken."""
    fallback_icon = None if play_icon else ft.Icons.IMAGE_OUTLINED
    layers: list[ft.Control] = [
        ft.Image(
            src=src,
            fit=ft.BoxFit.COVER,
            expand=True,
            error_content=_fallback(fallback_icon),
            fade_in_animation=ft.Animation(250, ft.AnimationCurve.EASE_OUT),
        )
        if src
        else _fallback(fallback_icon)
    ]
    if play_icon:
        layers.append(
            ft.Container(
                alignment=ft.Alignment.CENTER,
                content=ft.Container(
                    width=46,
                    height=46,
                    border_radius=Radius.PILL,
                    bgcolor=ft.Colors.with_opacity(0.45, "#000000"),
                    alignment=ft.Alignment.CENTER,
                    content=ft.Icon(ft.Icons.PLAY_ARROW_ROUNDED, color="#FFFFFF", size=28),
                ),
            )
        )
    if duration:
        layers.append(
            ft.Container(
                right=8,
                bottom=8,
                padding=ft.Padding.symmetric(horizontal=6, vertical=2),
                border_radius=4,
                bgcolor=ft.Colors.with_opacity(0.78, "#000000"),
                content=ft.Text(duration, size=11.5, color="#FFFFFF", weight=ft.FontWeight.W_600),
            )
        )
    if badge:
        layers.append(
            ft.Container(
                left=8,
                top=8,
                padding=ft.Padding.symmetric(horizontal=7, vertical=2),
                border_radius=4,
                bgcolor=ft.Colors.PRIMARY,
                content=ft.Text(badge.upper(), size=10.5, weight=ft.FontWeight.W_700, color=ft.Colors.ON_PRIMARY),
            )
        )
    return ft.Container(
        aspect_ratio=aspect_ratio,
        border_radius=radius,
        clip_behavior=ft.ClipBehavior.ANTI_ALIAS,
        content=ft.Stack(layers, expand=True, fit=ft.StackFit.EXPAND),
    )


def video_card(
    *,
    title_text: str,
    thumbnail_url: str | None,
    meta: str,
    duration: str | None = None,
    badge: str | None = None,
    on_click: Callable | None = None,
    trailing: ft.Control | None = None,
) -> ft.Container:
    """Video card: thumbnail, two-line title, meta line, optional trailing action."""
    title_row: list[ft.Control] = [
        ft.Text(
            title_text,
            size=14.5,
            weight=ft.FontWeight.W_600,
            max_lines=2,
            overflow=ft.TextOverflow.ELLIPSIS,
            expand=True,
        )
    ]
    if trailing:
        title_row.append(trailing)
    return ft.Container(
        on_click=on_click,
        border_radius=Radius.MD,
        ink=True,
        tooltip=title_text,
        content=ft.Column(
            spacing=Space.XS,
            tight=True,
            controls=[
                thumbnail(thumbnail_url, duration=duration, badge=badge),
                ft.Row(title_row, vertical_alignment=ft.CrossAxisAlignment.START, spacing=Space.XXS),
                muted(meta, size=12.5),
            ],
        ),
    )


def news_card(
    *,
    title_text: str,
    image_url: str | None,
    meta: str,
    excerpt: str | None = None,
    label: str | None = None,
    on_click: Callable | None = None,
) -> ft.Container:
    body: list[ft.Control] = []
    if label:
        body.append(eyebrow(label))
    body.append(ft.Text(title_text, size=16, weight=ft.FontWeight.W_600, max_lines=2, overflow=ft.TextOverflow.ELLIPSIS))
    if excerpt:
        body.append(muted(excerpt, size=13.5, max_lines=3, overflow=ft.TextOverflow.ELLIPSIS))
    body.append(muted(meta, size=12.5))
    return ft.Container(
        on_click=on_click,
        ink=True,
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        border_radius=Radius.MD,
        clip_behavior=ft.ClipBehavior.ANTI_ALIAS,
        content=ft.Column(
            spacing=0,
            tight=True,
            controls=[
                thumbnail(image_url, play_icon=False, radius=0),
                ft.Container(ft.Column(body, spacing=6, tight=True), padding=Space.MD),
            ],
        ),
    )


def avatar(initials: str, image_url: str | None = None, radius: int = 18) -> ft.CircleAvatar:
    return ft.CircleAvatar(
        content=None if image_url else ft.Text(initials, size=radius * 0.7, weight=ft.FontWeight.W_700),
        foreground_image_src=image_url,
        bgcolor=ft.Colors.PRIMARY_CONTAINER,
        color=ft.Colors.ON_PRIMARY_CONTAINER,
        radius=radius,
    )


def favorite_toggle(is_favorite: bool, on_toggle: Callable) -> ft.IconButton:
    return ft.IconButton(
        icon=ft.Icons.FAVORITE if is_favorite else ft.Icons.FAVORITE_BORDER,
        icon_color=ft.Colors.PRIMARY if is_favorite else ft.Colors.ON_SURFACE_VARIANT,
        tooltip=t("videos.remove_favorite") if is_favorite else t("videos.add_favorite"),
        on_click=on_toggle,
        icon_size=20,
    )
