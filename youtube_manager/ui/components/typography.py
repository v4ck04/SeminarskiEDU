"""Text helpers implementing the JutjubAnaliza type scale.

Scale (px): display 40 · h1 32 · h2 24 · h3 20 · title 16 · body 15 · small 13 · caption 12.
Display/heading text uses Sora; everything else uses Inter.
"""

from __future__ import annotations

import flet as ft

from ui.theme import FONT_DISPLAY


def display(text: str, size: int = 40, **kwargs) -> ft.Text:
    return ft.Text(text, size=size, weight=ft.FontWeight.W_700, font_family=FONT_DISPLAY, **kwargs)


def heading(text: str, level: int = 1, **kwargs) -> ft.Text:
    size = {1: 32, 2: 24, 3: 20}.get(level, 20)
    weight = ft.FontWeight.W_700 if level < 3 else ft.FontWeight.W_600
    return ft.Text(text, size=size, weight=weight, font_family=FONT_DISPLAY, **kwargs)


def title(text: str, size: float = 16, **kwargs) -> ft.Text:
    kwargs.setdefault("weight", ft.FontWeight.W_600)
    return ft.Text(text, size=size, **kwargs)


def body(text: str, **kwargs) -> ft.Text:
    return ft.Text(text, size=15, **kwargs)


def muted(text: str, size: int = 13, **kwargs) -> ft.Text:
    return ft.Text(text, size=size, color=ft.Colors.ON_SURFACE_VARIANT, **kwargs)


def eyebrow(text: str, color: str = ft.Colors.PRIMARY, **kwargs) -> ft.Text:
    """Small uppercase label above a heading."""
    return ft.Text(
        text.upper(),
        size=11.5,
        weight=ft.FontWeight.W_700,
        color=color,
        style=ft.TextStyle(letter_spacing=1.4),
        **kwargs,
    )
