"""AppContext helpers that do not need a running Flet session."""

from __future__ import annotations

from dataclasses import replace
from types import SimpleNamespace

import pytest

from config.settings import get_settings
from state.context import AppContext


def make_context(page_url: str | None, public_url: str | None = None, web: bool = True, platform: str = "linux") -> AppContext:
    import flet as ft

    settings = replace(get_settings(), public_url=public_url)
    page = SimpleNamespace(url=page_url, web=web, platform=ft.PagePlatform(platform))
    return AppContext(page=page, state=None, services=SimpleNamespace(settings=settings), prefs=None)  # type: ignore[arg-type]


@pytest.mark.parametrize(
    ("page_url", "public_url", "expected"),
    [
        ("ws://127.0.0.1:8550/ws", None, "http://127.0.0.1:8550/video/abc"),
        ("wss://vackoyt.rs/ws", None, "https://vackoyt.rs/video/abc"),
        ("http://localhost:8550/", None, "http://localhost:8550/video/abc"),
        ("ws://interni:8550", "https://vackoyt.rs/", "https://vackoyt.rs/video/abc"),
        (None, None, "/video/abc"),
    ],
)
def test_absolute_url(page_url, public_url, expected):
    assert make_context(page_url, public_url).absolute_url("/video/abc") == expected


@pytest.mark.parametrize(
    ("web", "platform", "embedded"),
    [(True, "linux", True), (False, "android", True), (False, "ios", True), (False, "macos", True),
     (False, "windows", False), (False, "linux", False)],
)
def test_embedded_player_support(web, platform, embedded):
    assert make_context("ws://x", web=web, platform=platform).supports_embedded_player is embedded
