"""AdminService: dashboard, videos, categories, users and contact requests."""

from __future__ import annotations

from datetime import datetime, timezone

import pytest

from config.settings import get_settings
from core.enums import ContactStatus, NewsStatus, Role, VideoSource, VideoStatus
from core.exceptions import ConflictError, ExternalServiceError, PermissionDeniedError, ValidationError
from database.connection import session_scope
from models import ActivityLog, ContactSubmission, News, User, UserSession, Video
from services.admin_service import AdminService
from services.dto import VideoInput
from services.message_service import MessageService
from services.youtube_service import YouTubeService


class OfflineYouTube(YouTubeService):
    def video_metadata(self, youtube_id):  # noqa: ANN001, ANN201
        raise ExternalServiceError("admin.videos.metadata_failed")


@pytest.fixture
def admin_service(db) -> AdminService:
    settings = get_settings()
    return AdminService(settings, OfflineYouTube(settings), MessageService(settings))


@pytest.fixture
def people(make_user, session):
    admin = make_user(Role.ADMIN, full_name="Admin Jedan")
    admin2 = make_user(Role.ADMIN, full_name="Admin Dva")
    user = make_user(Role.USER, full_name="Petar Perić", email="petar@primer.rs")
    session.commit()
    return admin.id, admin2.id, user.id


def video_form(**kw) -> VideoInput:  # noqa: ANN003
    data = dict(url="https://youtu.be/dQw4w9WgXcQ", title="Ćevapi na roštilju", description="Opis", category_id=None,
                status="published", is_featured=False)
    data.update(kw)
    return VideoInput(**data)


def test_only_admins(admin_service, people):
    _, _, user = people
    for call in (lambda: admin_service.dashboard(user), lambda: admin_service.users(user),
                 lambda: admin_service.save_category(user, None, "Recepti")):
        with pytest.raises(PermissionDeniedError):
            call()


def test_add_edit_delete_video_without_youtube(admin_service, people):
    admin, *_ = people
    cat = admin_service.save_category(admin, None, "Roštilj")
    row = admin_service.save_video(admin, None, video_form(category_id=cat.id, is_featured=True))
    assert row.youtube_id == "dQw4w9WgXcQ" and row.source == "manual" and row.category_name == "Roštilj"
    assert "mqdefault" in row.thumbnail_url
    with pytest.raises(ValidationError) as err:
        admin_service.save_video(admin, None, video_form())
    assert err.value.field_errors["url"] == "admin.videos.exists"
    updated = admin_service.save_video(admin, row.id, video_form(title="Novi naslov", status="hidden"))
    assert updated.title == "Novi naslov" and updated.status == "hidden" and updated.category_id is None
    assert admin_service.videos(admin, "naslov").total == 1
    assert admin_service.videos(admin, status="published").total == 0
    admin_service.delete_video(admin, row.id)
    assert admin_service.videos(admin).total == 0


def test_video_validation(admin_service, people):
    admin, *_ = people
    with pytest.raises(ValidationError) as err:
        admin_service.save_video(admin, None, video_form(url="nije adresa", title=""))
    assert set(err.value.field_errors) == {"url", "title"}


def test_categories(admin_service, people, session):
    admin, *_ = people
    cat = admin_service.save_category(admin, None, "Domaća kuhinja")
    assert cat.slug == "domaca-kuhinja"
    with pytest.raises(ValidationError):
        admin_service.save_category(admin, None, "domaća kuhinja")
    renamed = admin_service.save_category(admin, cat.id, "Kuhinja juga")
    assert renamed.slug == "kuhinja-juga"
    video = Video(youtube_id="abcdefghijk", title="T", category_id=cat.id)
    session.add(video)
    session.commit()
    assert admin_service.categories(admin)[0].video_count == 1
    admin_service.delete_category(admin, cat.id)
    session.expire_all()
    assert session.get(Video, video.id).category_id is None


def test_user_management_rules(admin_service, people, session):
    admin, admin2, user = people
    with pytest.raises(ValidationError):
        admin_service.set_role(admin, admin, "user")  # not yourself
    admin_service.set_role(admin, user, "admin")
    admin_service.set_role(admin, user, "user")
    session.add(UserSession(user_id=user, token_hash="x" * 64, expires_at=datetime(2099, 1, 1, tzinfo=timezone.utc)))
    session.commit()
    row = admin_service.set_active(admin, user, False)
    assert not row.is_active
    with session_scope() as s:
        assert s.query(UserSession).filter_by(user_id=user).one().revoked_at is not None
    assert admin_service.users(admin, role="inactive").total == 1
    assert admin_service.users(admin, "petar").items[0].email == "petar@primer.rs"


def test_admins_cannot_change_themselves(admin_service, people):
    admin, admin2, _ = people
    admin_service.set_role(admin, admin2, "user")
    # The acting admin is now the only one; every change to their own account is refused,
    # so the site always keeps an active administrator.
    for call in (lambda: admin_service.delete_user(admin, admin), lambda: admin_service.set_active(admin, admin, False),
                 lambda: admin_service.set_role(admin, admin, "user")):
        with pytest.raises(ValidationError) as err:
            call()
        assert err.value.message_key == "admin.users.cannot_self"
    with pytest.raises(PermissionDeniedError):  # the demoted admin lost access immediately
        admin_service.users(admin2)


def test_delete_user_with_news_is_refused(admin_service, people, session):
    admin, admin2, user = people
    session.add(News(title="Vest", slug="vest", body="x", status=NewsStatus.DRAFT, author_id=admin2))
    session.commit()
    with pytest.raises(ConflictError):
        admin_service.delete_user(admin, admin2)
    admin_service.delete_user(admin, user)
    with session_scope() as s:
        assert s.get(User, user) is None


def test_contacts_and_dashboard(admin_service, people, session):
    admin, *_ = people
    session.add_all([
        ContactSubmission(name="Ana", email="ana@primer.rs", subject="Saradnja", message="Poruka"),
        ContactSubmission(name="Mika", email="mika@primer.rs", subject="Pitanje", message="Poruka", status=ContactStatus.ARCHIVED),
    ])
    session.add(Video(youtube_id="zzzzzzzzzzz", title="Objavljen", status=VideoStatus.PUBLISHED, source=VideoSource.API))
    session.commit()
    data = admin_service.dashboard(admin)
    assert data.users == 3 and data.videos == 1 and data.new_contacts == 1
    page = admin_service.contacts(admin, "open")
    assert [c.subject for c in page.items] == ["Saradnja"]
    opened = admin_service.open_contact(admin, page.items[0].id)
    assert opened.status == "read" and opened.handled_by == "Admin Jedan"
    answered = admin_service.set_contact_status(admin, opened.id, "answered")
    assert answered.status == "answered"
    assert admin_service.new_contacts_count(admin) == 0
    assert admin_service.contacts(admin, "all", "mika").total == 1
    with session_scope() as s:
        assert s.query(ActivityLog).filter_by(action="contact.answered").count() == 1


def test_contact_status_must_be_known(admin_service, people, session):
    admin, _, user = people
    session.add(ContactSubmission(name="Ana", email="ana@primer.rs", subject="Saradnja", message="Poruka"))
    session.commit()
    contact_id = admin_service.contacts(admin, "all").items[0].id
    with pytest.raises(ValidationError):
        admin_service.set_contact_status(admin, contact_id, "obrisano")
    with pytest.raises(PermissionDeniedError):
        admin_service.contacts(user)


def test_youtube_status_without_configuration(admin_service, people):
    admin, *_ = people
    status = admin_service.youtube.status(admin)
    assert status.oauth_connected is False
