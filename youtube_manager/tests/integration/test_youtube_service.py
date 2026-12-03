"""YouTube API client parsing and channel sync (HTTP is mocked; no network)."""

from __future__ import annotations

from dataclasses import replace
from datetime import timedelta

import httpx
import pytest

from config.settings import GoogleOAuthSettings, get_settings
from core.enums import Role, VideoSource, VideoStatus
from core.exceptions import ExternalServiceError
from database.connection import session_scope
from integrations.youtube_api import YouTubeClient, best_thumbnail, parse_duration, parse_timestamp
from models import ActivityLog, Category, User, Video, YoutubeChannel
from services.youtube_service import YouTubeService, channel_url
from utils.security import encrypt_secret

CHANNEL = "UC1234567890abcdefghijkl"
UPLOADS = "UU1234567890abcdefghijkl"


def video_item(vid: str, title: str, views: int = 10, privacy: str = "public", live: str = "none", duration: str = "PT4M13S") -> dict:
    return {
        "id": vid,
        "snippet": {"title": title, "description": f"Opis {title}", "publishedAt": "2026-11-20T18:30:00Z",
                    "liveBroadcastContent": live, "thumbnails": {"high": {"url": f"https://i.ytimg.com/vi/{vid}/hq.jpg"}}},
        "contentDetails": {"duration": duration},
        "statistics": {"viewCount": str(views), "likeCount": "7"},
        "status": {"privacyStatus": privacy},
    }


class FakeYouTube:
    """Records requests and serves canned API responses."""

    def __init__(self, videos: list[dict], fail: int | None = None) -> None:
        self.videos = videos
        self.fail = fail
        self.requests: list[httpx.Request] = []

    def __call__(self, request: httpx.Request) -> httpx.Response:
        self.requests.append(request)
        if self.fail:
            return httpx.Response(self.fail, json={"error": {"errors": [{"reason": "quotaExceeded"}]}})
        path = request.url.path
        if path.endswith("/token"):
            return httpx.Response(200, json={"access_token": "kratkotrajni-token"})
        if path.endswith("/channels"):
            return httpx.Response(200, json={"items": [{
                "id": CHANNEL,
                "snippet": {"title": "VackoYT", "customUrl": "@vackoyt", "thumbnails": {"default": {"url": "https://yt3/x.jpg"}}},
                "statistics": {"subscriberCount": "15400", "hiddenSubscriberCount": False},
                "contentDetails": {"relatedPlaylists": {"uploads": UPLOADS}},
            }]})
        if path.endswith("/playlistItems"):
            token = request.url.params.get("pageToken")
            half = (len(self.videos) + 1) // 2
            chunk = self.videos[half:] if token else self.videos[:half]
            body = {"items": [{"contentDetails": {"videoId": v["id"]}} for v in chunk]}
            if not token and len(self.videos) > half:
                body["nextPageToken"] = "strana2"
            return httpx.Response(200, json=body)
        if path.endswith("/videos"):
            wanted = request.url.params["id"].split(",")
            return httpx.Response(200, json={"items": [v for v in self.videos if v["id"] in wanted]})
        return httpx.Response(404)


def make_service(fake: FakeYouTube, **overrides) -> YouTubeService:  # noqa: ANN003
    settings = replace(get_settings(), youtube_api_key="test-kljuc", youtube_channel_id=CHANNEL, **overrides)
    return YouTubeService(settings, http_factory=lambda: httpx.Client(transport=httpx.MockTransport(fake)))


# --- parsing --------------------------------------------------------------------------
@pytest.mark.parametrize(("value", "seconds"), [("PT4M13S", 253), ("PT1H2M3S", 3723), ("P1DT1S", 86401), ("PT45S", 45), ("P0D", 0), ("x", None), (None, None)])
def test_parse_duration(value, seconds):
    assert parse_duration(value) == seconds


def test_parse_helpers():
    assert parse_timestamp("2026-11-20T18:30:00Z").utcoffset() == timedelta(0)
    assert parse_timestamp("nije datum") is None
    assert best_thumbnail({"default": {"url": "a"}, "high": {"url": "b"}}) == "b"
    assert best_thumbnail({"high": {"url": "b"}, "medium": {"url": "c"}}) == "c"
    assert best_thumbnail(None) is None
    assert channel_url(CHANNEL, "vackoyt") == "https://www.youtube.com/@vackoyt"
    assert channel_url(CHANNEL, None) == f"https://www.youtube.com/channel/{CHANNEL}"
    assert channel_url(None, None) is None


def test_client_requires_credentials():
    with pytest.raises(ValueError):
        YouTubeClient()


# --- sync --------------------------------------------------------------------------------
def test_sync_creates_videos_and_channel(db):
    fake = FakeYouTube([video_item("aaaaaaaaaaa", "Prvi", 100), video_item("bbbbbbbbbbb", "Drugi", 50),
                        video_item("ccccccccccc", "Privatni", privacy="private"), video_item("ddddddddddd", "Uskoro", live="upcoming")])
    result = make_service(fake).sync()
    assert (result.created, result.updated, result.skipped, result.channel_title) == (2, 0, 2, "VackoYT")
    with session_scope() as s:
        videos = {v.youtube_id: v for v in s.query(Video).all()}
        assert set(videos) == {"aaaaaaaaaaa", "bbbbbbbbbbb"}
        first = videos["aaaaaaaaaaa"]
        assert (first.view_count, first.like_count, first.duration_seconds) == (100, 7, 253)
        assert first.source == VideoSource.API and first.status == VideoStatus.PUBLISHED
        assert first.synced_at is not None
        channel = s.query(YoutubeChannel).one()
        assert (channel.channel_id, channel.subscriber_count, channel.uploads_playlist_id) == (CHANNEL, 15400, UPLOADS)
        assert channel.last_sync_at is not None
        assert s.query(ActivityLog).filter_by(action="youtube.synced").count() == 1
    # Pagination was followed and the API key sent as a query parameter, never as a header.
    assert any(r.url.params.get("pageToken") == "strana2" for r in fake.requests)
    assert all(r.url.params.get("key") == "test-kljuc" and "authorization" not in r.headers for r in fake.requests)


def test_sync_keeps_admin_choices(db):
    with session_scope() as s:
        category = Category(name="Muzika", slug="muzika")
        s.add(category)
        s.flush()
        s.add(Video(youtube_id="aaaaaaaaaaa", title="Stari naslov", source=VideoSource.API, status=VideoStatus.HIDDEN,
                    category_id=category.id, is_featured=True, view_count=1))
        s.add(Video(youtube_id="bbbbbbbbbbb", title="Naslov administratora", source=VideoSource.MANUAL, view_count=1))
    fake = FakeYouTube([video_item("aaaaaaaaaaa", "Novi naslov", 900), video_item("bbbbbbbbbbb", "Naslov sa YouTube-a", 300)])
    result = make_service(fake).sync()
    assert (result.created, result.updated) == (0, 2)
    with session_scope() as s:
        api_video = s.query(Video).filter_by(youtube_id="aaaaaaaaaaa").one()
        assert api_video.title == "Novi naslov" and api_video.view_count == 900
        assert api_video.status == VideoStatus.HIDDEN and api_video.is_featured and api_video.category_id is not None
        manual = s.query(Video).filter_by(youtube_id="bbbbbbbbbbb").one()
        assert manual.title == "Naslov administratora" and manual.view_count == 300


def test_sync_is_idempotent(db):
    fake = FakeYouTube([video_item("aaaaaaaaaaa", "Prvi")])
    service = make_service(fake)
    service.sync()
    assert service.sync().created == 0
    with session_scope() as s:
        assert s.query(Video).count() == 1 and s.query(YoutubeChannel).count() == 1


def test_sync_failure_keeps_local_data(db):
    with session_scope() as s:
        s.add(Video(youtube_id="lokalni0001", title="Lokalni video"))
    with pytest.raises(ExternalServiceError) as exc:
        make_service(FakeYouTube([], fail=403)).sync()
    assert exc.value.message_key == "youtube.sync_failed"
    with session_scope() as s:
        assert s.query(Video).count() == 1


def test_network_error_is_external_service_error(db):
    def broken(request):  # noqa: ANN001, ANN202
        raise httpx.ConnectError("offline", request=request)

    settings = replace(get_settings(), youtube_api_key="k", youtube_channel_id=CHANNEL)
    service = YouTubeService(settings, http_factory=lambda: httpx.Client(transport=httpx.MockTransport(broken)))
    with pytest.raises(ExternalServiceError):
        service.sync()


def test_not_configured(db):
    service = YouTubeService(get_settings())
    assert not service.is_configured()
    with pytest.raises(ExternalServiceError) as exc:
        service.sync()
    assert exc.value.message_key == "youtube.not_configured"


def test_oauth_channel_uses_refreshed_token(db):
    settings = get_settings()
    with session_scope() as s:
        s.add(YoutubeChannel(channel_id=CHANNEL, title="VackoYT",
                             refresh_token_encrypted=encrypt_secret("osvezi-me", settings.secret_key)))
    fake = FakeYouTube([video_item("aaaaaaaaaaa", "Prvi")])
    google = GoogleOAuthSettings(client_id="id", client_secret="tajna", redirect_url="http://localhost/oauth_callback")
    service = YouTubeService(replace(settings, google=google), http_factory=lambda: httpx.Client(transport=httpx.MockTransport(fake)))
    assert service.is_configured()
    assert service.sync().created == 1
    token_request = fake.requests[0]
    assert token_request.url.path.endswith("/token")
    assert b"refresh_token=osvezi-me" in token_request.content
    api_requests = fake.requests[1:]
    assert all(r.headers["authorization"] == "Bearer kratkotrajni-token" for r in api_requests)
    assert api_requests[0].url.params.get("mine") == "true"


def test_needs_sync(db):
    service = make_service(FakeYouTube([video_item("aaaaaaaaaaa", "Prvi")]))
    assert service.needs_sync(timedelta(hours=6))
    service.sync()
    assert not service.needs_sync(timedelta(hours=6))


# --- public info ---------------------------------------------------------------------------
def test_channel_info_and_team(db):
    service = make_service(FakeYouTube([video_item("aaaaaaaaaaa", "Prvi", 1200), video_item("bbbbbbbbbbb", "Drugi", 34)]))
    info = service.channel_info()
    assert not info.connected and info.video_count == 0 and info.url == f"https://www.youtube.com/channel/{CHANNEL}"
    service.sync()
    info = service.channel_info()
    assert info.connected and info.title == "VackoYT" and info.url == "https://www.youtube.com/@vackoyt"
    assert (info.video_count, info.total_views, info.subscriber_count) == (2, 1234, 15400)

    with session_scope() as s:
        s.add_all([
            User(email="a@primer.rs", full_name="Đorđe Šćekić", role=Role.ADMIN, bio="Montaža"),
            User(email="b@primer.rs", full_name="Bivši Admin", role=Role.ADMIN, is_active=False),
            User(email="c@primer.rs", full_name="Obični Korisnik", role=Role.USER),
        ])
    team = service.team()
    assert [(m.full_name, m.initials, m.bio) for m in team] == [("Đorđe Šćekić", "ĐŠ", "Montaža")]


def test_settings_repr_hides_secrets():
    settings = replace(get_settings(), youtube_api_key="tajni-kljuc-123")
    assert "tajni-kljuc-123" not in repr(settings)
    assert settings.secret_key not in repr(settings)


# --- connecting the channel (OAuth) ---------------------------------------------------
@pytest.fixture
def admin_id(db, make_user, session) -> int:
    user = make_user(Role.ADMIN)
    session.commit()
    return user.id


def oauth_service(fake: FakeYouTube) -> YouTubeService:
    google = GoogleOAuthSettings(client_id="id.apps.googleusercontent.com", client_secret="tajna", redirect_url="http://localhost/oauth")
    settings = replace(get_settings(), google=google, youtube_api_key=None, youtube_channel_id=None)
    return YouTubeService(settings, http_factory=lambda: httpx.Client(transport=httpx.MockTransport(fake)))


def test_connect_stores_encrypted_token_and_disconnects(admin_id):
    service = oauth_service(FakeYouTube([video_item("aaaaaaaaaaa", "Prvi")]))
    info = service.connect(admin_id, "osvezavajuci-token")
    assert info.title == "VackoYT" and info.connected
    with session_scope() as s:
        row = s.query(YoutubeChannel).one()
        assert row.refresh_token_encrypted and "osvezavajuci-token" not in row.refresh_token_encrypted
    status = service.status(admin_id)
    assert status.oauth_connected and status.configured
    assert service.sync(admin_id).created == 1
    service.disconnect(admin_id)
    assert not service.status(admin_id).oauth_connected


def test_connect_requires_admin(db, make_user, session):
    user = make_user(Role.USER)
    session.commit()
    from core.exceptions import PermissionDeniedError

    with pytest.raises(PermissionDeniedError):
        oauth_service(FakeYouTube([])).connect(user.id, "token")


def test_connect_failure_is_reported(admin_id):
    with pytest.raises(ExternalServiceError) as err:
        oauth_service(FakeYouTube([], fail=401)).connect(admin_id, "token")
    assert err.value.message_key == "admin.youtube.connect_failed"


def test_video_metadata(admin_id):
    service = make_service(FakeYouTube([video_item("bbbbbbbbbbb", "Đuveč")]))
    assert service.video_metadata("bbbbbbbbbbb").title == "Đuveč"
    with pytest.raises(ExternalServiceError):
        make_service(FakeYouTube([], fail=403)).video_metadata("bbbbbbbbbbb")
