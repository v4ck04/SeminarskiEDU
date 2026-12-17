"""Safe Markdown rendering for article bodies (no raw HTML; links opened deliberately)."""

from __future__ import annotations

import flet as ft

from state.context import AppContext
from ui.theme import FONT_DISPLAY, Radius

_EXTERNAL_SCHEMES = ("https://", "http://", "mailto:")
_TEXT = ft.Colors.ON_SURFACE


def markdown_view(app: AppContext, text: str) -> ft.Markdown:
    def on_link(e: ft.Event) -> None:
        url = str(e.data or "").strip()
        if url.startswith("/") and not url.startswith("//"):
            app.navigate(url)  # internal link, e.g. /video/abc
        elif url.lower().startswith(_EXTERNAL_SCHEMES):
            app.page.run_task(app.open_url, url)
        # anything else (javascript:, data:, file:) is ignored

    return ft.Markdown(
        value=text,
        selectable=True,
        extension_set=ft.MarkdownExtensionSet.GITHUB_FLAVORED,
        auto_follow_links=False,
        on_tap_link=on_link,
        image_error_content=ft.Container(),
        md_style_sheet=ft.MarkdownStyleSheet(
            p_text_style=ft.TextStyle(size=16, height=1.6, color=_TEXT),
            list_bullet_text_style=ft.TextStyle(size=16, color=_TEXT),
            blockquote_text_style=ft.TextStyle(size=16, height=1.5, color=ft.Colors.ON_SURFACE_VARIANT, italic=True),
            code_text_style=ft.TextStyle(size=14, font_family="monospace", color=_TEXT, bgcolor=ft.Colors.SURFACE_CONTAINER_HIGHEST),
            table_head_text_style=ft.TextStyle(size=15, weight=ft.FontWeight.W_600, color=_TEXT),
            table_body_text_style=ft.TextStyle(size=15, color=_TEXT),
            h1_text_style=ft.TextStyle(color=_TEXT, size=26, font_family=FONT_DISPLAY, weight=ft.FontWeight.W_700),
            h2_text_style=ft.TextStyle(color=_TEXT, size=22, font_family=FONT_DISPLAY, weight=ft.FontWeight.W_700),
            h3_text_style=ft.TextStyle(color=_TEXT, size=18, font_family=FONT_DISPLAY, weight=ft.FontWeight.W_600),
            a_text_style=ft.TextStyle(color=ft.Colors.PRIMARY, decoration=ft.TextDecoration.UNDERLINE),
            blockquote_decoration=ft.BoxDecoration(
                border=ft.Border(left=ft.BorderSide(3, ft.Colors.PRIMARY)),
                bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
                border_radius=Radius.SM,
            ),
            block_spacing=14,
        ),
    )
