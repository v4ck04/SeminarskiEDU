"""ASGI helpers for serving the Flet web app."""

from __future__ import annotations

from collections.abc import Awaitable, Callable, MutableMapping
from typing import Any

Scope = MutableMapping[str, Any]
Message = MutableMapping[str, Any]
ASGIApp = Callable[[Scope, Callable[[], Awaitable[Message]], Callable[[Message], Awaitable[None]]], Awaitable[None]]

# Flet's web server sends cross-origin isolation headers (needed only for the
# multi-threaded WebAssembly renderer). They make browsers refuse every
# cross-origin iframe, including the YouTube player, so they are removed; the
# CanvasKit renderer is used instead. Response hardening headers are added.
_DROP = {b"cross-origin-embedder-policy", b"cross-origin-opener-policy", b"access-control-allow-origin"}
_ADD = [
    (b"x-content-type-options", b"nosniff"),
    (b"referrer-policy", b"strict-origin-when-cross-origin"),
]


class EmbedFriendlyHeaders:
    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive, send) -> None:  # noqa: ANN001
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_wrapper(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = [(k, v) for k, v in message.get("headers", []) if k.lower() not in _DROP]
                present = {k.lower() for k, _ in headers}
                headers += [(k, v) for k, v in _ADD if k not in present]
                message["headers"] = headers
            await send(message)

        await self.app(scope, receive, send_wrapper)
