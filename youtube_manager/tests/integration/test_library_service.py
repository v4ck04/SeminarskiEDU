"""LibraryService: favorites, lists, ordering, privacy and sharing."""

from __future__ import annotations

import pytest

from config.settings import get_settings
from core.enums import ListPrivacy, Role, VideoStatus
from core.exceptions import NotFoundError, PermissionDeniedError, ValidationError
from database.connection import session_scope
from models import FavoriteList, Video
from services.library_service import LibraryService


@pytest.fixture
def library(db) -> LibraryService:
    return LibraryService(get_settings())


@pytest.fixture
def people(make_user, session):
    owner = make_user(Role.USER, full_name="Đorđe Petrović")
    other = make_user(Role.USER, full_name="Ana Anić")
    session.commit()
    return owner.id, other.id


@pytest.fixture
def videos(session):
    rows = []
    for i, status in enumerate([VideoStatus.PUBLISHED] * 3 + [VideoStatus.HIDDEN]):
        video = Video(youtube_id=f"vid{i:08d}", title=f"Video {i}", status=status, view_count=i)
        session.add(video)
        rows.append(video)
    session.commit()
    return [v.id for v in rows]


def test_toggle_favorite_and_list(library, people, videos):
    owner, _ = people
    assert library.toggle_favorite(owner, videos[0]) is True
    assert library.toggle_favorite(owner, videos[1]) is True
    assert library.favorite_ids(owner) == {videos[0], videos[1]}
    page = library.favorites(owner)
    assert page.total == 2 and page.items[0].id == videos[1]  # newest first
    assert library.toggle_favorite(owner, videos[0]) is False
    assert library.favorite_ids(owner) == {videos[1]}


def test_hidden_video_cannot_be_favorited_and_disappears(library, people, videos, session):
    owner, _ = people
    with pytest.raises(NotFoundError):
        library.toggle_favorite(owner, videos[3])
    library.toggle_favorite(owner, videos[0])
    session.get(Video, videos[0]).status = VideoStatus.HIDDEN
    session.commit()
    assert library.favorites(owner).total == 0


def test_guest_cannot_use_favorites(library, videos):
    with pytest.raises(PermissionDeniedError):
        library.toggle_favorite(None, videos[0])


def test_create_list_validates_and_rejects_duplicates(library, people):
    owner, other = people
    with pytest.raises(ValidationError) as err:
        library.create_list(owner, "a")
    assert err.value.field_errors["name"] == "validation.too_short"
    created = library.create_list(owner, "Recepti sa juga", "Najbolje", "link")
    assert created.privacy == "link" and len(created.share_id) >= 16
    with pytest.raises(ValidationError) as err:
        library.create_list(owner, "RECEPTI SA JUGA")
    assert err.value.field_errors["name"] == "lists.name_taken"
    library.create_list(other, "Recepti sa juga")  # names are per user


def test_add_remove_and_reorder(library, people, videos):
    owner, _ = people
    lst = library.create_list(owner, "Moja lista")
    assert library.add_to_list(owner, lst.id, videos[0]) is True
    assert library.add_to_list(owner, lst.id, videos[1]) is True
    assert library.add_to_list(owner, lst.id, videos[1]) is False
    with pytest.raises(NotFoundError):
        library.add_to_list(owner, lst.id, videos[3])  # hidden
    library.move_item(owner, lst.id, videos[1], -1)
    assert [c.id for c in library.get_list(owner, lst.id).items] == [videos[1], videos[0]]
    library.remove_from_list(owner, lst.id, videos[1])
    detail = library.get_list(owner, lst.id)
    assert [c.id for c in detail.items] == [videos[0]] and detail.summary.video_count == 1
    choices = library.lists_for_video(owner, videos[0])
    assert choices[0].contains is True


def test_lists_are_private_to_their_owner(library, people, videos):
    owner, other = people
    lst = library.create_list(owner, "Tajna lista")
    for call in (lambda: library.get_list(other, lst.id), lambda: library.add_to_list(other, lst.id, videos[0]),
                 lambda: library.delete_list(other, lst.id), lambda: library.update_list(other, lst.id, "X lista", None, "public")):
        with pytest.raises(NotFoundError):
            call()


def test_sharing_respects_privacy_and_reset(library, people, videos):
    owner, other = people
    lst = library.create_list(owner, "Za prijatelje")
    library.add_to_list(owner, lst.id, videos[0])
    with pytest.raises(NotFoundError):
        library.shared_list(lst.share_id, other)  # private
    assert library.shared_list(lst.share_id, owner).is_owner  # the owner may preview
    library.update_list(owner, lst.id, "Za prijatelje", None, "link")
    shared = library.shared_list(lst.share_id)
    assert shared.owner_name == "Đorđe Petrović" and [c.id for c in shared.items] == [videos[0]]
    assert library.public_profile(owner).lists == []  # "link" is not listed on the profile
    renewed = library.reset_share_link(owner, lst.id)
    assert renewed.share_id != lst.share_id
    with pytest.raises(NotFoundError):
        library.shared_list(lst.share_id)
    library.update_list(owner, lst.id, "Za prijatelje", None, "public")
    assert [s.name for s in library.public_profile(owner).lists] == ["Za prijatelje"]


def test_deleting_list_removes_share(library, people):
    owner, _ = people
    lst = library.create_list(owner, "Privremena", privacy="link")
    library.delete_list(owner, lst.id)
    with session_scope() as s:
        assert s.get(FavoriteList, lst.id) is None
    with pytest.raises(NotFoundError):
        library.shared_list(lst.share_id)


def test_inactive_owner_hides_shared_list(library, people, session):
    owner, _ = people
    lst = library.create_list(owner, "Javna", privacy=ListPrivacy.PUBLIC.value)
    from models import User

    session.get(User, owner).is_active = False
    session.commit()
    with pytest.raises(NotFoundError):
        library.shared_list(lst.share_id)


def test_list_limits(library, people, videos, monkeypatch):
    from services import library_service

    owner, _ = people
    monkeypatch.setattr(library_service, "MAX_LISTS", 2)
    monkeypatch.setattr(library_service, "MAX_LIST_ITEMS", 1)
    first = library.create_list(owner, "Prva lista")
    library.create_list(owner, "Druga lista")
    with pytest.raises(ValidationError):
        library.create_list(owner, "Treća lista")
    library.add_to_list(owner, first.id, videos[0])
    with pytest.raises(ValidationError):
        library.add_to_list(owner, first.id, videos[1])


def test_move_item_at_the_edges_is_harmless(library, people, videos):
    owner, _ = people
    lst = library.create_list(owner, "Redosled")
    library.add_to_list(owner, lst.id, videos[0])
    library.add_to_list(owner, lst.id, videos[1])
    library.move_item(owner, lst.id, videos[0], -1)  # already first
    library.move_item(owner, lst.id, videos[1], 1)  # already last
    assert [c.id for c in library.get_list(owner, lst.id).items] == [videos[0], videos[1]]
