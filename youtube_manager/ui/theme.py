"""VackoYT design tokens and Flet theme construction.

Brand: near-black navy ground, chrome silver, emerald green glow (from the
VackoYT logo). Components never use literal colors for surfaces or text;
they use Material color-scheme roles (ft.Colors.SURFACE, PRIMARY, …) which
`build_theme()` maps to these tokens, so light and dark themes both work.
"""

from __future__ import annotations

from dataclasses import dataclass

import flet as ft

FONT_DISPLAY = "Sora"
FONT_BODY = "Inter"

FONTS = {FONT_DISPLAY: "fonts/Sora.ttf", FONT_BODY: "fonts/Inter.ttf"}


class Space:
    XXS = 4
    XS = 8
    SM = 12
    MD = 16
    LG = 24
    XL = 32
    XXL = 48


class Radius:
    SM = 8  # buttons, inputs, chips
    MD = 12  # cards
    LG = 16  # dialogs, hero media
    PILL = 999


class Breakpoint:
    """Content width thresholds (logical pixels)."""

    PHONE = 600
    TABLET = 1024
    MAX_CONTENT = 1240  # centered content column on wide screens


@dataclass(frozen=True)
class Palette:
    bg: str
    surface: str
    surface_2: str
    surface_3: str
    ink: str
    ink_2: str
    line: str
    line_strong: str
    accent: str
    on_accent: str
    accent_container: str
    on_accent_container: str
    chrome: str
    on_chrome: str
    error: str
    on_error: str
    error_container: str
    on_error_container: str
    success: str
    success_container: str
    warning: str
    warning_container: str


DARK = Palette(
    bg="#070B14",
    surface="#0F1624",
    surface_2="#172134",
    surface_3="#1E2A40",
    ink="#F1F4F8",
    ink_2="#A3ADBD",
    line="#232E44",
    line_strong="#34425E",
    accent="#34D98E",
    on_accent="#04170D",
    accent_container="#10392A",
    on_accent_container="#9AF2C6",
    chrome="#C9CED6",
    on_chrome="#0B111C",
    error="#F2827A",
    on_error="#3A0B08",
    error_container="#4A1A1A",
    on_error_container="#FFD9D5",
    success="#5BE3A4",
    success_container="#123D2A",
    warning="#F0A94A",
    warning_container="#3E2A0C",
)

LIGHT = Palette(
    bg="#F4F6F9",
    surface="#FFFFFF",
    surface_2="#EDF0F5",
    surface_3="#E2E7EF",
    ink="#0B1220",
    ink_2="#4F5A6B",
    line="#DCE1EA",
    line_strong="#C2CAD6",
    accent="#0B7346",
    on_accent="#FFFFFF",
    accent_container="#D3F2E3",
    on_accent_container="#05351F",
    chrome="#5D6675",
    on_chrome="#FFFFFF",
    error="#B3261E",
    on_error="#FFFFFF",
    error_container="#FCE3E1",
    on_error_container="#5C0F0A",
    success="#1F7A4D",
    success_container="#DDF3E8",
    warning="#A35F00",
    warning_container="#FBEBD3",
)


def palette_for(mode: ft.ThemeMode) -> Palette:
    return LIGHT if mode == ft.ThemeMode.LIGHT else DARK


def _color_scheme(p: Palette) -> ft.ColorScheme:
    return ft.ColorScheme(
        primary=p.accent,
        on_primary=p.on_accent,
        primary_container=p.accent_container,
        on_primary_container=p.on_accent_container,
        secondary=p.chrome,
        on_secondary=p.on_chrome,
        secondary_container=p.surface_3,
        on_secondary_container=p.ink,
        tertiary=p.warning,
        tertiary_container=p.warning_container,
        error=p.error,
        on_error=p.on_error,
        error_container=p.error_container,
        on_error_container=p.on_error_container,
        surface=p.bg,
        on_surface=p.ink,
        on_surface_variant=p.ink_2,
        surface_container_lowest=p.bg,
        surface_container_low=p.surface,
        surface_container=p.surface,
        surface_container_high=p.surface_2,
        surface_container_highest=p.surface_3,
        outline=p.line_strong,
        outline_variant=p.line,
        surface_tint=ft.Colors.TRANSPARENT,
        inverse_surface=p.ink,
        on_inverse_surface=p.bg,
        shadow="#000000",
        scrim="#000000",
    )


def build_theme(p: Palette) -> ft.Theme:
    radius_sm = ft.RoundedRectangleBorder(radius=Radius.SM)
    return ft.Theme(
        font_family=FONT_BODY,
        use_material3=True,
        color_scheme=_color_scheme(p),
        scaffold_bgcolor=p.bg,
        canvas_color=p.bg,
        divider_color=p.line,
        visual_density=ft.VisualDensity.COMFORTABLE,
        page_transitions=ft.PageTransitionsTheme(
            android=ft.PageTransitionTheme.FADE_FORWARDS,
            ios=ft.PageTransitionTheme.CUPERTINO,
            linux=ft.PageTransitionTheme.FADE_FORWARDS,
            macos=ft.PageTransitionTheme.FADE_FORWARDS,
            windows=ft.PageTransitionTheme.FADE_FORWARDS,
        ),
        filled_button_theme=ft.FilledButtonTheme(
            style=ft.ButtonStyle(
                shape=radius_sm,
                padding=ft.Padding.symmetric(horizontal=18, vertical=14),
                text_style=ft.TextStyle(weight=ft.FontWeight.W_600, size=14, font_family=FONT_BODY),
            )
        ),
        outlined_button_theme=ft.OutlinedButtonTheme(
            style=ft.ButtonStyle(
                shape=radius_sm,
                padding=ft.Padding.symmetric(horizontal=18, vertical=14),
                side=ft.BorderSide(1, p.line_strong),
                text_style=ft.TextStyle(weight=ft.FontWeight.W_600, size=14, font_family=FONT_BODY),
            )
        ),
        text_button_theme=ft.TextButtonTheme(
            style=ft.ButtonStyle(shape=radius_sm, text_style=ft.TextStyle(weight=ft.FontWeight.W_600, size=14, font_family=FONT_BODY))
        ),
        input_decoration_theme=ft.InputDecorationTheme(
            filled=True,
            fill_color=p.surface,
            border=ft.OutlineInputBorder(border_radius=ft.BorderRadius.all(Radius.SM)),
            hint_style=ft.TextStyle(color=p.ink_2),
        ),
        card_theme=ft.CardTheme(
            color=p.surface,
            elevation=0,
            shape=ft.RoundedRectangleBorder(radius=Radius.MD, side=ft.BorderSide(1, p.line)),
            margin=ft.Margin.all(0),
        ),
        dialog_theme=ft.DialogTheme(
            bgcolor=p.surface,
            shape=ft.RoundedRectangleBorder(radius=Radius.LG),
            title_text_style=ft.TextStyle(font_family=FONT_DISPLAY, size=20, weight=ft.FontWeight.W_700, color=p.ink),
            content_text_style=ft.TextStyle(size=14, color=p.ink_2),
        ),
        snackbar_theme=ft.SnackBarTheme(
            bgcolor=p.surface_3,
            content_text_style=ft.TextStyle(color=p.ink, size=14),
            behavior=ft.SnackBarBehavior.FLOATING,
            shape=ft.RoundedRectangleBorder(radius=Radius.MD),
            action_text_color=p.accent,
        ),
        tooltip_theme=ft.TooltipTheme(
            decoration=ft.BoxDecoration(bgcolor=p.surface_3, border_radius=ft.BorderRadius.all(6)),
            text_style=ft.TextStyle(color=p.ink, size=12),
        ),
        navigation_bar_theme=ft.NavigationBarTheme(
            bgcolor=p.surface,
            indicator_color=p.accent_container,
            label_text_style=ft.TextStyle(size=11, weight=ft.FontWeight.W_500),
        ),
        progress_indicator_theme=ft.ProgressIndicatorTheme(color=p.accent),
        scrollbar_theme=ft.ScrollbarTheme(thumb_color=p.line_strong, thickness=6, radius=3),
        popup_menu_theme=ft.PopupMenuTheme(
            color=p.surface_2,
            shape=ft.RoundedRectangleBorder(radius=Radius.MD),
        ),
    )


def apply_theme(page: ft.Page, mode: ft.ThemeMode) -> None:
    page.fonts = FONTS
    page.theme = build_theme(LIGHT)
    page.dark_theme = build_theme(DARK)
    page.theme_mode = mode
    page.bgcolor = palette_for(mode).bg
