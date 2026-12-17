"""VideoService: public listing, search, filters, sorting, pagination, detail and home sections."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest

from config.settings import get_settings
from core.enums import VideoSort, VideoStatus
from core.exceptions import NotFoundError
from database.connection import session_scope
from models import Category, Video
from services.dto import default_thumbnail
from services.video_service import VideoService, parse_sort

BASE = datetime(2026, 11, 1, 12, 0, tzinfo=timezone.utc)


def yid(n: int) -> str:
    return f"vid{n:08d}"


@pytest.fixture
def service(db) -> VideoService:
    return VideoService(get_settings())


@pytest.fixture
def catalog(db):
    """10 published videos (2 in 'muzika'), 1 hidden, 1 draft."""
    with session_scope() as s:
        music = Category(name="Muzika", slug="muzika", sort_order=1)
        games = Category(name="Igrice", slug="igrice", sort_order=2)
        empty = Category(name="Kuvanje", slug="kuvanje", sort_order=3)
        s.add_all([music, games, empty])
        s.flush()
        for n in range(10):
            s.add(Video(youtube_id=yid(n), title=f"Epizoda {n}", published_at=BASE + timedelta(days=n), view_count=n * 100,
                        category=music if n in (2, 5) else games, status=VideoStatus.PUBLISHED))
        s.add(Video(youtube_id=yid(20), title="Ćevapi i šljivovica u Đakovici", description="Recept za ŽELJKA",
                    published_at=BASE - timedelta(days=30), view_count=5, status=VideoStatus.PUBLISHED))
        s.add(Video(youtube_id=yid(30), title="Skriveni Ćevapi", status=VideoStatus.HIDDEN))
        s.add(Video(youtube_id=yid(31), title="Nacrt", status=VideoStatus.DRAFT, published_at=BASE + timedelta(days=99)))


def ids(page) -> list[str]:  # noqa: ANN001
    return [c.youtube_id for c in page.items]


def test_newest_first_and_pagination(service, catalog):
    first = service.list_published(page=1, page_size=4)
    assert first.total == 11 and first.pages == 3
    assert ids(first) == [yid(9), yid(8), yid(7), yid(6)]
    assert (first.start, first.end) == (1, 4)
    last = service.list_published(page=3, page_size=4)
    assert ids(last) == [yid(1), yid(0), yid(20)]
    assert (last.start, last.end) == (9, 11)
    # Out-of-range pages are clamped to the last page.
    assert service.list_published(page=99, page_size=4).page == 3


def test_sorting(service, catalog):
    assert ids(service.list_published(sort=VideoSort.OLDEST, page_size=2)) == [yid(20), yid(0)]
    assert ids(service.list_published(sort=VideoSort.POPULAR, page_size=2)) == [yid(9), yid(8)]


@pytest.mark.parametrize("query", ["ćevapi", "CEVAPI", "djakovici", "đakovici", "sljivovica", "željka", "cevapi recept"])
def test_search_ignores_case_and_diacritics(service, catalog, query):
    assert ids(service.list_published(search=query)) == [yid(20)]


def test_search_excludes_unpublished_and_escapes_wildcards(service, catalog):
    assert ids(service.list_published(search="skriveni")) == []
    assert service.list_published(search="%").total == 0
    assert service.list_published(search="_").total == 0


def test_category_filter_and_categories(service, catalog):
    assert set(ids(service.list_published(category_slug="muzika"))) == {yid(2), yid(5)}
    assert service.list_published(category_slug="nepostoji").total == 0
    options = service.categories()
    assert [(c.slug, c.video_count) for c in options] == [("muzika", 2), ("igrice", 8)]
    assert "kuvanje" in [c.slug for c in service.categories(only_with_videos=False)]


def test_detail_and_not_found(service, catalog):
    detail = service.get_published(yid(20))
    assert detail.card.title.startswith("Ćevapi")
    assert detail.card.thumbnail_url == default_thumbnail(yid(20))
    assert detail.embed_url.startswith("https://www.youtube-nocookie.com/embed/" + yid(20))
    assert detail.youtube_url == f"https://www.youtube.com/watch?v={yid(20)}"
    for missing in (yid(30), yid(31), "nepostojeci1", "", "../../etc"):
        with pytest.raises(NotFoundError):
            service.get_published(missing)


def test_related_prefers_same_category(service, catalog):
    related = service.related(yid(2), limit=3)
    assert related[0].youtube_id == yid(5)
    assert yid(2) not in [r.youtube_id for r in related]
    assert len(related) == 3
    assert service.related("nepostojeci1") == []


def test_home_sections(service, catalog):
    home = service.home(latest=4, popular=2)
    assert home.hero.youtube_id == yid(9)  # newest when nothing is featured
    assert [c.youtube_id for c in home.latest] == [yid(8), yid(7), yid(6), yid(5)]
    assert [c.youtube_id for c in home.popular] == [yid(9), yid(8)]
    with session_scope() as s:
        s.query(Video).filter_by(youtube_id=yid(3)).one().is_featured = True
    home = service.home(latest=4)
    assert home.hero.youtube_id == yid(3) and home.hero.is_featured
    assert yid(3) not in [c.youtube_id for c in home.latest]


def test_home_without_videos(service):
    home = service.home()
    assert home.hero is None and home.latest == [] and home.popular == []


def test_parse_sort():
    assert parse_sort("popular") == VideoSort.POPULAR
    assert parse_sort(None) == VideoSort.NEWEST
    assert parse_sort("nesto") == VideoSort.NEWEST


def test_search_text_follows_title_changes(catalog):
    with session_scope() as s:
        video = s.query(Video).filter_by(youtube_id=yid(1)).one()
        video.title = "Novi naslov sa ĐUVEČOM"
    with session_scope() as s:
        assert "djuvecom" in s.query(Video).filter_by(youtube_id=yid(1)).one().search_text
