"""YouTube channel synchronisation.

Public pages always read from the local database; syncing only refreshes it.
When YouTube is not configured or unreachable, the site keeps serving the
videos already stored (and videos added manually by administrators).
"""

from __future__ import annotations

import threading
from collections.abc import Callable
from datetime import datetime, timedelta, timezone

import httpx
from sqlalchemy import select

from config.settings import Settings
from core.enums import Role, VideoSource, VideoStatus
from core.exceptions import ExternalServiceError, NotFoundError
from core.logger import get_logger
from database.connection import session_scope
from integrations.youtube_api import VideoData, YouTubeApiError, YouTubeClient, refresh_access_token
from models import User, Video, YoutubeChannel
from repositories.activity_repository import ActivityRepository
from repositories.video_repository import ChannelRepository, VideoRepository
from services.dto import ChannelInfo, SyncResult, TeamMember, YouTubeStatus, initials_for
from utils.security import decrypt_secret, encrypt_secret

log = get_logger("youtube")
MAX_SYNC_VIDEOS = 500


def channel_url(channel_id: str | None, custom_url: str | None) -> str | None:
    if custom_url:
        handle = custom_url if custom_url.startswith("@") else f"@{custom_url}"
        return f"https://www.youtube.com/{handle}"
    if channel_id:
        return f"https://www.youtube.com/channel/{channel_id}"
    return None


class YouTubeService:
    def __init__(self, settings: Settings, http_factory: Callable[[], httpx.Client] | None = None) -> None:
        self.settings = settings
        self._http_factory = http_factory or (lambda: httpx.Client(timeout=15.0))
        self._lock = threading.Lock()

    # --- configuration -----------------------------------------------------------
    def _client(self, channel: YoutubeChannel | None) -> tuple[YouTubeClient, str | None]:
        """Client plus the channel id to request (None = the OAuth token owner's channel)."""
        http = self._http_factory()
        google = self.settings.google
        if channel and channel.refresh_token_encrypted and google.enabled:
            refresh = decrypt_secret(channel.refresh_token_encrypted, self.settings.secret_key)
            if refresh:
                token = refresh_access_token(google.client_id or "", google.client_secret or "", refresh, http=http)
                return YouTubeClient(access_token=token, http=http), None
            log.warning("Stored YouTube refresh token cannot be decrypted (SECRET_KEY changed?)")
        channel_id = (channel.channel_id if channel else None) or self.settings.youtube_channel_id
        if self.settings.youtube_api_key and channel_id:
            return YouTubeClient(api_key=self.settings.youtube_api_key, http=http), channel_id
        raise ExternalServiceError("youtube.not_configured")

    def is_configured(self) -> bool:
        if self.settings.youtube_api_key and self.settings.youtube_channel_id:
            return True
        with session_scope() as s:
            channel = ChannelRepository(s).current()
            return bool(channel and (channel.refresh_token_encrypted and self.settings.google.enabled
                                     or (self.settings.youtube_api_key and channel.channel_id)))

    def needs_sync(self, max_age: timedelta) -> bool:
        with session_scope() as s:
            channel = ChannelRepository(s).current()
            last = channel.last_sync_at if channel else None
        return last is None or datetime.now(timezone.utc) - last > max_age

    # --- sync ------------------------------------------------------------------------
    def sync(self, acting_user_id: int | None = None) -> SyncResult:
        """Fetch the channel and its uploads and upsert them. Raises ExternalServiceError on failure."""
        if not self._lock.acquire(blocking=False):
            raise ExternalServiceError("youtube.sync_running")
        try:
            return self._sync(acting_user_id)
        finally:
            self._lock.release()

    def _sync(self, acting_user_id: int | None) -> SyncResult:
        with session_scope() as s:
            channel = ChannelRepository(s).current()
            if channel is not None:
                s.expunge(channel)
        client, channel_id = self._client(channel)
        try:
            info = client.channel(channel_id)
            ids = client.upload_ids(info.uploads_playlist_id, MAX_SYNC_VIDEOS) if info.uploads_playlist_id else []
            fetched = list(client.videos(ids))
        except YouTubeApiError as exc:
            log.warning("YouTube sync failed: %s", exc)
            raise ExternalServiceError("youtube.sync_failed") from exc

        now = datetime.now(timezone.utc)
        created = updated = skipped = 0
        with session_scope() as s:
            channels = ChannelRepository(s)
            row = channels.current()
            if row is None:
                row = channels.add(YoutubeChannel(channel_id=info.channel_id, title=info.title))
            row.channel_id = info.channel_id
            row.title = info.title[:150]
            row.custom_url = (info.custom_url or None) and info.custom_url[:100]
            row.thumbnail_url = info.thumbnail_url
            row.subscriber_count = info.subscriber_count
            row.uploads_playlist_id = info.uploads_playlist_id
            row.last_sync_at = now

            videos = VideoRepository(s)
            existing = videos.by_youtube_ids([v.youtube_id for v in fetched])
            for data in fetched:
                video = existing.get(data.youtube_id)
                if video is None:
                    if not data.is_public or data.is_upcoming:
                        skipped += 1
                        continue
                    videos.add(Video(
                        youtube_id=data.youtube_id, title=data.title, description=data.description or None,
                        thumbnail_url=data.thumbnail_url, published_at=data.published_at,
                        duration_seconds=data.duration_seconds, view_count=data.view_count, like_count=data.like_count,
                        status=VideoStatus.PUBLISHED, source=VideoSource.API, synced_at=now,
                    ))
                    created += 1
                    continue
                # Statistics are always refreshed; title/description only for videos that come from the API,
                # so an administrator's edits to manually added videos are kept. Status, category and
                # "featured" are never touched by sync.
                if video.source == VideoSource.API:
                    video.title = data.title
                    video.description = data.description or None
                    video.published_at = data.published_at or video.published_at
                video.thumbnail_url = data.thumbnail_url or video.thumbnail_url
                video.duration_seconds = data.duration_seconds if data.duration_seconds is not None else video.duration_seconds
                video.view_count = data.view_count
                video.like_count = data.like_count
                video.synced_at = now
                updated += 1
            ActivityRepository(s).log("youtube.synced", acting_user_id, "youtube_channel", row.id,
                                      f"{info.title}: +{created}, ~{updated}")
        log.info("YouTube sync done: created=%s updated=%s skipped=%s", created, updated, skipped)
        return SyncResult(created=created, updated=updated, skipped=skipped, channel_title=info.title)

    # --- single video / connection management -----------------------------------------
    def video_metadata(self, youtube_id: str) -> VideoData:
        """Fetch one video's details (used when an administrator adds a video by hand)."""
        with session_scope() as s:
            channel = ChannelRepository(s).current()
            if channel is not None:
                s.expunge(channel)
        try:
            client, _ = self._client(channel)
            items = list(client.videos([youtube_id]))
        except YouTubeApiError as exc:
            log.info("Video metadata unavailable for %s: %s", youtube_id, exc)
            raise ExternalServiceError("admin.videos.metadata_failed") from exc
        except ExternalServiceError as exc:
            raise ExternalServiceError("admin.videos.metadata_failed") from exc
        if not items:
            raise NotFoundError("admin.videos.metadata_failed")
        return items[0]

    def connect(self, admin_id: int, refresh_token: str) -> ChannelInfo:
        """Store the channel an administrator authorised with Google (read-only YouTube access)."""
        from services.auth_service import AuthService

        google = self.settings.google
        if not google.enabled or not refresh_token:
            raise ExternalServiceError("admin.youtube.connect_failed")
        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
        http = self._http_factory()
        try:
            access = refresh_access_token(google.client_id or "", google.client_secret or "", refresh_token, http=http)
            info = YouTubeClient(access_token=access, http=http).channel(None)
        except YouTubeApiError as exc:
            log.warning("YouTube connect failed: %s", exc)
            raise ExternalServiceError("admin.youtube.connect_failed") from exc
        with session_scope() as s:
            channels = ChannelRepository(s)
            row = channels.current() or channels.add(YoutubeChannel(channel_id=info.channel_id, title=info.title[:150]))
            row.channel_id = info.channel_id
            row.title = info.title[:150]
            row.custom_url = (info.custom_url or None) and info.custom_url[:100]
            row.thumbnail_url = info.thumbnail_url
            row.subscriber_count = info.subscriber_count
            row.uploads_playlist_id = info.uploads_playlist_id
            row.refresh_token_encrypted = encrypt_secret(refresh_token, self.settings.secret_key)
            row.connected_by_id = admin_id
            ActivityRepository(s).log("youtube.connected", admin_id, "youtube_channel", row.id, info.title)
        return self.channel_info()

    def disconnect(self, admin_id: int) -> None:
        """Forget the stored Google authorisation; already synced videos stay."""
        from services.auth_service import AuthService

        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            row = ChannelRepository(s).current()
            if row is not None and row.refresh_token_encrypted:
                row.refresh_token_encrypted = None
                ActivityRepository(s).log("youtube.disconnected", admin_id, "youtube_channel", row.id, row.title)

    def status(self, admin_id: int) -> YouTubeStatus:
        from services.auth_service import AuthService

        with session_scope() as s:
            AuthService.require_admin(s, admin_id)
            row = ChannelRepository(s).current()
            oauth = bool(row and row.refresh_token_encrypted)
        return YouTubeStatus(
            channel=self.channel_info(), configured=self.is_configured(), oauth_connected=oauth,
            api_key_configured=bool(self.settings.youtube_api_key), google_enabled=self.settings.google.enabled,
            sync_hours=self.settings.youtube_sync_hours,
        )

    # --- public info ---------------------------------------------------------------
    def channel_info(self) -> ChannelInfo:
        with session_scope() as s:
            channel = ChannelRepository(s).current()
            count, views = VideoRepository(s).published_stats()
            if channel is None:
                return ChannelInfo(
                    title=None, url=channel_url(self.settings.youtube_channel_id, None), thumbnail_url=None,
                    subscriber_count=None, video_count=count, total_views=views, last_sync_at=None, connected=False,
                )
            return ChannelInfo(
                title=channel.title, url=channel_url(channel.channel_id, channel.custom_url), thumbnail_url=channel.thumbnail_url,
                subscriber_count=channel.subscriber_count, video_count=count, total_views=views,
                last_sync_at=channel.last_sync_at, connected=True,
            )

    def team(self) -> list[TeamMember]:
        """The channel team shown on "O nama": active administrators."""
        with session_scope() as s:
            admins = s.scalars(select(User).where(User.role == Role.ADMIN, User.is_active.is_(True)).order_by(User.created_at, User.id)).all()
            result = []
            for user in admins:
                result.append(TeamMember(full_name=user.full_name, initials=initials_for(user.full_name, user.email),
                                         bio=user.bio, avatar_path=user.avatar_path))
            return result


_background_started = False
_background_lock = threading.Lock()


def start_background_sync(service: YouTubeService, every_hours: int) -> bool:
    """Sync at startup when stale, then every `every_hours`. One thread per process; errors are only logged."""
    global _background_started
    if every_hours <= 0:
        return False
    with _background_lock:
        if _background_started:
            return False
        _background_started = True

    interval = timedelta(hours=every_hours)
    stop = threading.Event()

    def loop() -> None:
        while not stop.is_set():
            try:
                if service.is_configured() and service.needs_sync(interval):
                    service.sync()
            except ExternalServiceError as exc:
                log.warning("Background YouTube sync skipped: %s", exc.message_key)
            except Exception:  # noqa: BLE001 - keep the thread alive
                log.exception("Background YouTube sync crashed")
            stop.wait(min(interval.total_seconds(), 3600))

    threading.Thread(target=loop, name="youtube-sync", daemon=True).start()
    return True
