"""Minimal YouTube Data API v3 client (read-only).

Authenticates with either an API key (public channel data) or an OAuth access
token (the connected channel). Only the fields JutjubAnaliza stores are requested.
"""

from __future__ import annotations

import re
from collections.abc import Iterator
from dataclasses import dataclass
from datetime import datetime

import httpx

API_BASE = "https://www.googleapis.com/youtube/v3"
TOKEN_URL = "https://oauth2.googleapis.com/token"
READONLY_SCOPE = "https://www.googleapis.com/auth/youtube.readonly"
_BATCH = 50
_DURATION_RE = re.compile(r"^P(?:(?P<d>\d+)D)?(?:T(?:(?P<h>\d+)H)?(?:(?P<m>\d+)M)?(?:(?P<s>\d+)S)?)?$")


class YouTubeApiError(Exception):
    def __init__(self, message: str, status: int | None = None) -> None:
        super().__init__(message)
        self.status = status


@dataclass(frozen=True)
class ChannelData:
    channel_id: str
    title: str
    custom_url: str | None
    thumbnail_url: str | None
    subscriber_count: int | None
    uploads_playlist_id: str | None


@dataclass(frozen=True)
class VideoData:
    youtube_id: str
    title: str
    description: str
    thumbnail_url: str | None
    published_at: datetime | None
    duration_seconds: int | None
    view_count: int
    like_count: int | None
    is_public: bool
    is_upcoming: bool


def parse_duration(value: str | None) -> int | None:
    """ISO 8601 duration ('PT1H2M3S') to seconds."""
    if not value:
        return None
    match = _DURATION_RE.match(value)
    if not match:
        return None
    parts = {k: int(v) for k, v in match.groupdict().items() if v}
    return parts.get("d", 0) * 86400 + parts.get("h", 0) * 3600 + parts.get("m", 0) * 60 + parts.get("s", 0)


def parse_timestamp(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None


def _int(value: object) -> int | None:
    try:
        return int(value)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return None


def best_thumbnail(thumbnails: dict | None) -> str | None:
    thumbnails = thumbnails or {}
    # maxres and medium are 16:9; high/standard/default are 4:3 with black bars.
    for size in ("maxres", "medium", "high", "standard", "default"):
        url = (thumbnails.get(size) or {}).get("url")
        if url:
            return url
    return None


class YouTubeClient:
    def __init__(self, *, api_key: str | None = None, access_token: str | None = None,
                 http: httpx.Client | None = None, timeout: float = 15.0) -> None:
        if not api_key and not access_token:
            raise ValueError("api_key or access_token is required")
        self.api_key = api_key
        self.access_token = access_token
        self.http = http or httpx.Client(timeout=timeout)

    # --- transport -------------------------------------------------------------
    def _get(self, resource: str, **params: object) -> dict:
        headers = {"Accept": "application/json"}
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        else:
            params["key"] = self.api_key
        try:
            response = self.http.get(f"{API_BASE}/{resource}", params=params, headers=headers)
        except httpx.HTTPError as exc:
            raise YouTubeApiError(f"Network error: {exc.__class__.__name__}") from exc
        if response.status_code != 200:
            reason = ""
            try:
                errors = response.json().get("error", {}).get("errors") or [{}]
                reason = errors[0].get("reason", "")
            except ValueError:
                pass
            raise YouTubeApiError(f"YouTube API {resource} failed: HTTP {response.status_code} {reason}".strip(), response.status_code)
        return response.json()

    # --- resources ---------------------------------------------------------------
    def channel(self, channel_id: str | None = None) -> ChannelData:
        """The channel by id, or the token owner's channel when no id is given."""
        params: dict[str, object] = {"part": "snippet,statistics,contentDetails"}
        if channel_id:
            params["id"] = channel_id
        else:
            params["mine"] = "true"
        items = self._get("channels", **params).get("items") or []
        if not items:
            raise YouTubeApiError("Channel not found", 404)
        item = items[0]
        snippet = item.get("snippet") or {}
        stats = item.get("statistics") or {}
        return ChannelData(
            channel_id=item["id"],
            title=snippet.get("title") or item["id"],
            custom_url=snippet.get("customUrl"),
            thumbnail_url=best_thumbnail(snippet.get("thumbnails")),
            subscriber_count=None if stats.get("hiddenSubscriberCount") else _int(stats.get("subscriberCount")),
            uploads_playlist_id=(item.get("contentDetails") or {}).get("relatedPlaylists", {}).get("uploads"),
        )

    def upload_ids(self, playlist_id: str, limit: int = 500) -> list[str]:
        ids: list[str] = []
        token: str | None = None
        while len(ids) < limit:
            params: dict[str, object] = {"part": "contentDetails", "playlistId": playlist_id, "maxResults": _BATCH}
            if token:
                params["pageToken"] = token
            data = self._get("playlistItems", **params)
            for item in data.get("items") or []:
                video_id = (item.get("contentDetails") or {}).get("videoId")
                if video_id and video_id not in ids:
                    ids.append(video_id)
            token = data.get("nextPageToken")
            if not token:
                break
        return ids[:limit]

    def videos(self, ids: list[str]) -> Iterator[VideoData]:
        for start in range(0, len(ids), _BATCH):
            chunk = ids[start : start + _BATCH]
            data = self._get("videos", part="snippet,contentDetails,statistics,status", id=",".join(chunk), maxResults=_BATCH)
            for item in data.get("items") or []:
                snippet = item.get("snippet") or {}
                stats = item.get("statistics") or {}
                status = item.get("status") or {}
                yield VideoData(
                    youtube_id=item["id"],
                    title=(snippet.get("title") or item["id"])[:200],
                    description=snippet.get("description") or "",
                    thumbnail_url=best_thumbnail(snippet.get("thumbnails")),
                    published_at=parse_timestamp(snippet.get("publishedAt")),
                    duration_seconds=parse_duration((item.get("contentDetails") or {}).get("duration")),
                    view_count=_int(stats.get("viewCount")) or 0,
                    like_count=_int(stats.get("likeCount")),
                    is_public=status.get("privacyStatus", "public") == "public",
                    is_upcoming=snippet.get("liveBroadcastContent") == "upcoming",
                )


def refresh_access_token(client_id: str, client_secret: str, refresh_token: str, http: httpx.Client | None = None) -> str:
    """Exchange a stored refresh token for a short-lived access token."""
    http = http or httpx.Client(timeout=15.0)
    try:
        response = http.post(
            TOKEN_URL,
            data={"client_id": client_id, "client_secret": client_secret, "refresh_token": refresh_token, "grant_type": "refresh_token"},
        )
    except httpx.HTTPError as exc:
        raise YouTubeApiError(f"Network error: {exc.__class__.__name__}") from exc
    if response.status_code != 200:
        raise YouTubeApiError(f"Token refresh failed: HTTP {response.status_code}", response.status_code)
    token = response.json().get("access_token")
    if not token:
        raise YouTubeApiError("Token refresh returned no access token")
    return token
