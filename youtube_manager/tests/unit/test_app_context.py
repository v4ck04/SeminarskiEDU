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


class FakeDialogPage:
    def __init__(self) -> None:
        self.shown: list = []
        self.open: list = []

    def show_dialog(self, dialog) -> None:  # noqa: ANN001
        self.shown.append(dialog)
        self.open.append(dialog)

    def pop_dialog(self):  # noqa: ANN201
        return self.open.pop() if self.open else None


class FakeRenderer:
    def __init__(self) -> None:
        self.calls = 0

    def render(self, build):  # noqa: ANN001, ANN201
        self.calls += 1
        return build()


def test_dialog_builders_run_inside_the_renderer_and_route_change_closes_all():
    import flet as ft

    page, renderer = FakeDialogPage(), FakeRenderer()
    app = AppContext(page=page, state=None, services=None, prefs=None, renderer=renderer)  # type: ignore[arg-type]
    built = ft.AlertDialog(title=ft.Text("Naslov"))
    app.show_dialog(lambda: built)  # a builder: component content must be created by the renderer
    app.show_dialog(ft.AlertDialog(title=ft.Text("Drugi")))  # a ready dialog is shown as is
    assert renderer.calls == 1 and page.shown[0] is built and len(page.shown) == 2
    app.close_all_dialogs()
    assert page.open == []
