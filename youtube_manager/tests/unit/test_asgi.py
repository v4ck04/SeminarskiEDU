"""The web server wrapper removes the headers that block the embedded YouTube player."""

from __future__ import annotations

import asyncio

from core.asgi import EmbedFriendlyHeaders


async def inner(scope, receive, send):  # noqa: ANN001, ANN201
    await send({"type": "http.response.start", "status": 200, "headers": [
        (b"Cross-Origin-Embedder-Policy", b"require-corp"),
        (b"cross-origin-opener-policy", b"same-origin"),
        (b"access-control-allow-origin", b"*"),
        (b"content-type", b"text/html"),
    ]})
    await send({"type": "http.response.body", "body": b"ok"})


def run(scope_type: str = "http") -> list[dict]:
    sent: list[dict] = []

    async def send(message):  # noqa: ANN001, ANN202
        sent.append(message)

    async def receive():  # noqa: ANN202
        return {"type": "http.request"}

    asyncio.run(EmbedFriendlyHeaders(inner)({"type": scope_type}, receive, send))
    return sent


def test_isolation_headers_removed_and_hardening_added():
    headers = dict(run()[0]["headers"])
    assert b"Cross-Origin-Embedder-Policy" not in headers and b"cross-origin-opener-policy" not in headers
    assert b"access-control-allow-origin" not in headers
    assert headers[b"content-type"] == b"text/html"
    assert headers[b"x-content-type-options"] == b"nosniff"
    assert headers[b"referrer-policy"] == b"strict-origin-when-cross-origin"


def test_non_http_scopes_pass_through():
    assert run("lifespan")[0]["headers"][0][0] == b"Cross-Origin-Embedder-Policy"
