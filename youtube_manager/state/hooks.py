"""Reusable component hooks."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, Generic, TypeVar
from urllib.parse import parse_qs, urlparse

import flet as ft

from core.logger import get_logger
from state.context import AppContext

T = TypeVar("T")
log = get_logger("hooks")


@dataclass
class AsyncData(Generic[T]):
    data: T | None
    error: Exception | None
    loading: bool
    reload: Callable[[], None]


def use_async(app: AppContext, fn: Callable[..., T], *args: Any, deps: list[Any] | None = None) -> AsyncData[T]:
    """Run a blocking service call in a worker thread whenever `deps` change.

    Responses from superseded requests are ignored, so fast typing in a search
    box never shows stale results.
    """
    data, set_data = ft.use_state(None)
    error, set_error = ft.use_state(None)
    loading, set_loading = ft.use_state(True)
    nonce, set_nonce = ft.use_state(0)
    latest = ft.use_ref(0)

    async def load() -> None:
        latest.current += 1
        ticket = latest.current
        set_loading(True)
        try:
            result = await app.run(fn, *args)
        except Exception as exc:  # noqa: BLE001 - shown as an error state
            if ticket == latest.current:
                if not hasattr(exc, "message_key"):
                    log.exception("Loading data failed")
                set_error(exc)
                set_loading(False)
            return
        if ticket == latest.current:
            set_data(result)
            set_error(None)
            set_loading(False)

    ft.use_effect(lambda: app.page.run_task(load), [*(deps or []), nonce])
    return AsyncData(data=data, error=error, loading=loading, reload=lambda: set_nonce(nonce + 1))


def use_query_params() -> dict[str, str]:
    """Query-string parameters of the current route; re-renders when the location changes."""
    ft.use_route_location()  # subscribe to location changes
    route = ft.context.page.route or "/"
    return {k: v[0] for k, v in parse_qs(urlparse(route).query).items() if v and v[0]}
