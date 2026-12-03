"""NewsService: visibility rules, scheduling, slugs, search, admin checks and images."""

from __future__ import annotations

import io
from dataclasses import replace
from datetime import datetime, timedelta, timezone

import pytest
from PIL import Image

from config.settings import get_settings
from core.enums import NewsStatus, Role
from core.exceptions import NotFoundError, PermissionDeniedError, ValidationError
from database.connection import session_scope
from i18n import format_datetime_input
from models import ActivityLog, News, NewsImage
from services import media_service
from services.dto import NewsInput
from services.media_service import MediaService
from services.news_service import MAX_GALLERY_IMAGES, NewsService


def png() -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", (32, 18), (52, 217, 142)).save(buffer, "PNG")
    return buffer.getvalue()


@pytest.fixture
def news(db, tmp_path, monkeypatch) -> NewsService:
    assets = tmp_path / "assets"
    monkeypatch.setattr(media_service, "ASSETS_DIR", assets)
    settings = replace(get_settings(), upload_dir=assets / "uploads")
    return NewsService(settings, MediaService(settings))


@pytest.fixture
def admin(make_user, session):
    user = make_user(Role.ADMIN, full_name="Admin Vesti")
    session.commit()
    return user


@pytest.fixture
def user(make_user, session):
    user = make_user(Role.USER)
    session.commit()
    return user


def form(**overrides) -> NewsInput:  # noqa: ANN003
    data = {"title": "Nova sezona počinje", "excerpt": "Kratko o sezoni", "body": "# Naslov\n\nTekst **vesti** o đuveču.",
            "embed_url": "", "status": "draft", "publish_at_text": "", "is_featured": False}
    data.update(overrides)
    return NewsInput(**data)


def at(delta: timedelta) -> str:
    return format_datetime_input(datetime.now(timezone.utc) + delta)


# --- saving & validation ---------------------------------------------------------------
def test_create_draft_is_not_public(news, admin):
    saved = news.save(admin.id, None, form())
    assert saved.slug == "nova-sezona-pocinje" and saved.status == "draft" and saved.publish_at is None and not saved.is_live
    assert news.list_published().total == 0
    with pytest.raises(NotFoundError):
        news.get_published(saved.slug)


def test_publish_sets_date_and_is_public(news, admin):
    saved = news.save(admin.id, None, form(status="published", embed_url="https://youtu.be/dQw4w9WgXcQ", is_featured=True))
    assert saved.is_live and saved.publish_at is not None
    detail = news.get_published(saved.slug)
    assert detail.embed_youtube_id == "dQw4w9WgXcQ" and detail.card.author_name == "Admin Vesti" and detail.card.is_featured
    with session_scope() as s:
        assert s.query(ActivityLog).filter_by(action="news.published", entity_id=saved.id).count() == 1


def test_republishing_keeps_original_date_and_slug(news, admin):
    saved = news.save(admin.id, None, form(status="published"))
    again = news.save(admin.id, saved.id, form(status="published", title="Potpuno novi naslov"))
    assert again.publish_at == saved.publish_at
    assert again.slug == saved.slug  # public address stays stable


def test_draft_slug_follows_title_and_is_unique(news, admin):
    first = news.save(admin.id, None, form(title="Šta je novo?"))
    second = news.save(admin.id, None, form(title="Šta je novo?"))
    assert (first.slug, second.slug) == ("sta-je-novo", "sta-je-novo-2")
    renamed = news.save(admin.id, first.id, form(title="Drugi naslov"))
    assert renamed.slug == "drugi-naslov"


def test_scheduled_goes_live_when_time_passes(news, admin):
    saved = news.save(admin.id, None, form(status="scheduled", publish_at_text=at(timedelta(days=1))))
    assert saved.status == "scheduled" and not saved.is_live
    assert news.list_published().total == 0
    with session_scope() as s:
        s.get(News, saved.id).publish_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    assert news.list_published().total == 1
    assert news.get_published(saved.slug).card.title == "Nova sezona počinje"


@pytest.mark.parametrize(
    ("text", "error"),
    [("", "validation.required"), ("sutra u podne", "validation.datetime"), ("31.02.2027. 10:00", "validation.datetime")],
)
def test_schedule_validation(news, admin, text, error):
    with pytest.raises(ValidationError) as exc:
        news.save(admin.id, None, form(status="scheduled", publish_at_text=text))
    assert exc.value.field_errors == {"publish_at": error}


def test_schedule_in_past_is_rejected(news, admin):
    with pytest.raises(ValidationError) as exc:
        news.save(admin.id, None, form(status="scheduled", publish_at_text=at(-timedelta(hours=2))))
    assert exc.value.field_errors == {"publish_at": "admin.news.schedule_past"}


def test_field_validation(news, admin):
    with pytest.raises(ValidationError) as exc:
        news.save(admin.id, None, form(title="A", excerpt="x" * 401, body="", embed_url="https://vimeo.com/1"))
    assert set(exc.value.field_errors) == {"title", "excerpt", "body", "embed_url"}


def test_only_admins_manage_news(news, admin, user):
    with pytest.raises(PermissionDeniedError):
        news.save(user.id, None, form())
    saved = news.save(admin.id, None, form())
    for call in (lambda: news.admin_list(user.id), lambda: news.get_for_edit(user.id, saved.id),
                 lambda: news.delete(user.id, saved.id), lambda: news.set_cover(user.id, saved.id, png())):
        with pytest.raises(PermissionDeniedError):
            call()


# --- listing ------------------------------------------------------------------------------
def test_public_list_order_search_and_latest(news, admin):
    for i, title in enumerate(["Prva vest", "Ćevapi festival u Leskovcu", "Treća vest"]):
        saved = news.save(admin.id, None, form(title=title, status="published"))
        with session_scope() as s:
            s.get(News, saved.id).publish_at = datetime(2026, 11, 1 + i, tzinfo=timezone.utc)
    news.save(admin.id, None, form(title="Cevapi nacrt"))  # draft must not be found
    page = news.list_published()
    assert [c.title for c in page.items] == ["Treća vest", "Ćevapi festival u Leskovcu", "Prva vest"]
    assert [c.title for c in news.list_published(search="CEVAPI leskov").items] == ["Ćevapi festival u Leskovcu"]
    assert [c.title for c in news.latest(2)] == ["Treća vest", "Ćevapi festival u Leskovcu"]


def test_admin_list_filters(news, admin):
    news.save(admin.id, None, form(title="Nacrt jedan"))
    news.save(admin.id, None, form(title="Objavljena", status="published"))
    news.save(admin.id, None, form(title="Zakazana", status="scheduled", publish_at_text=at(timedelta(days=2))))
    assert news.admin_list(admin.id).total == 3
    assert [r.title for r in news.admin_list(admin.id, status="scheduled").items] == ["Zakazana"]
    assert [r.title for r in news.admin_list(admin.id, search="nacrt").items] == ["Nacrt jedan"]
    live = {r.title: r.is_live for r in news.admin_list(admin.id).items}
    assert live == {"Nacrt jedan": False, "Objavljena": True, "Zakazana": False}


# --- images -----------------------------------------------------------------------------------
def test_cover_replace_and_remove_deletes_files(news, admin):
    saved = news.save(admin.id, None, form())
    first = news.set_cover(admin.id, saved.id, png()).cover_image
    assert (media_service.ASSETS_DIR / first).exists()
    second = news.set_cover(admin.id, saved.id, png()).cover_image
    assert second != first and not (media_service.ASSETS_DIR / first).exists()
    assert news.remove_cover(admin.id, saved.id).cover_image is None
    assert not (media_service.ASSETS_DIR / second).exists()


def test_invalid_cover_keeps_existing(news, admin):
    saved = news.save(admin.id, None, form())
    cover = news.set_cover(admin.id, saved.id, png()).cover_image
    with pytest.raises(ValidationError):
        news.set_cover(admin.id, saved.id, b"not an image")
    assert news.get_for_edit(admin.id, saved.id).cover_image == cover


def test_gallery_add_caption_reorder_remove(news, admin):
    saved = news.save(admin.id, None, form(status="published"))
    data = news.add_images(admin.id, saved.id, [png(), png(), png()])
    ids = [i.id for i in data.images]
    news.update_caption(admin.id, ids[0], "  Pogled sa  Kopaonika ")
    moved = news.move_image(admin.id, ids[2], -1)
    assert [i.id for i in moved.images] == [ids[0], ids[2], ids[1]]
    assert moved.images[0].caption == "Pogled sa Kopaonika"
    news.move_image(admin.id, ids[0], -1)  # already first: no change
    removed_path = moved.images[1].path
    after = news.remove_image(admin.id, ids[2])
    assert [i.id for i in after.images] == [ids[0], ids[1]]
    assert not (media_service.ASSETS_DIR / removed_path).exists()
    assert [i.id for i in news.get_published(saved.slug).images] == [ids[0], ids[1]]
    with pytest.raises(ValidationError):
        news.update_caption(admin.id, ids[0], "x" * 201)


def test_gallery_limit_and_atomic_failure(news, admin):
    saved = news.save(admin.id, None, form())
    with pytest.raises(ValidationError) as exc:
        news.add_images(admin.id, saved.id, [png()] * (MAX_GALLERY_IMAGES + 1))
    assert exc.value.field_errors == {"gallery": "admin.news.gallery_limit"}
    with pytest.raises(ValidationError):
        news.add_images(admin.id, saved.id, [png(), b"broken"])
    with session_scope() as s:
        assert s.query(NewsImage).count() == 0
    uploads = media_service.ASSETS_DIR / "uploads"
    assert not uploads.exists() or not any(p.is_file() for p in uploads.rglob("*"))


def test_delete_removes_article_and_files(news, admin):
    saved = news.save(admin.id, None, form())
    cover = news.set_cover(admin.id, saved.id, png()).cover_image
    gallery = news.add_images(admin.id, saved.id, [png()]).images[0].path
    news.delete(admin.id, saved.id)
    with session_scope() as s:
        assert s.query(News).count() == 0 and s.query(NewsImage).count() == 0
    assert not (media_service.ASSETS_DIR / cover).exists() and not (media_service.ASSETS_DIR / gallery).exists()
    with pytest.raises(NotFoundError):
        news.get_for_edit(admin.id, saved.id)


def test_status_enum_values():
    assert {s.value for s in NewsStatus} == {"draft", "scheduled", "published"}
