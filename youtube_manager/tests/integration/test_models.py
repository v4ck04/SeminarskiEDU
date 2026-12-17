"""Schema behaviour: constraints, relationships and deletion rules."""

from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, StatementError

from core.enums import ListPrivacy, NewsStatus, Role
from models import (
    Category,
    Conversation,
    Favorite,
    FavoriteList,
    FavoriteListItem,
    Message,
    News,
    NewsImage,
    User,
    Video,
)
from utils.security import generate_share_id


def make_video(session, youtube_id="dQw4w9WgXcQ", **kwargs):
    video = Video(youtube_id=youtube_id, title=kwargs.pop("title", "Probni video"), **kwargs)
    session.add(video)
    session.flush()
    return video


def test_email_is_unique(session, make_user):
    make_user(email="isti@primer.rs")
    with pytest.raises(IntegrityError):
        make_user(email="isti@primer.rs")


def test_role_is_restricted_to_known_values(session, make_user):
    user = make_user()
    with pytest.raises((StatementError, IntegrityError, LookupError)):
        session.execute(User.__table__.update().where(User.id == user.id).values(role="superadmin"))
        session.flush()


def test_datetimes_are_timezone_aware_utc(session, make_user):
    user = make_user()
    user.locked_until = datetime(2026, 12, 3, 15, 0, tzinfo=timezone(timedelta(hours=1)))
    session.flush()
    session.expire_all()
    loaded = session.get(User, user.id)
    assert loaded.locked_until.tzinfo is not None
    assert loaded.locked_until == datetime(2026, 12, 3, 14, 0, tzinfo=timezone.utc)
    assert loaded.created_at.tzinfo is not None


def test_naive_datetime_is_rejected(session, make_user):
    user = make_user()
    user.locked_until = datetime(2026, 12, 3, 15, 0)
    with pytest.raises(StatementError):
        session.flush()


def test_youtube_id_length_check(session):
    with pytest.raises(IntegrityError):
        make_video(session, youtube_id="short")


def test_favorite_unique_per_user_and_video(session, make_user):
    user, video = make_user(), make_video(session)
    session.add(Favorite(user_id=user.id, video_id=video.id))
    session.flush()
    session.add(Favorite(user_id=user.id, video_id=video.id))
    with pytest.raises(IntegrityError):
        session.flush()


def test_list_names_unique_per_user_but_not_globally(session, make_user):
    a, b = make_user(), make_user()
    session.add_all([
        FavoriteList(user_id=a.id, name="Za ispit", share_id=generate_share_id()),
        FavoriteList(user_id=b.id, name="Za ispit", share_id=generate_share_id()),
    ])
    session.flush()
    session.add(FavoriteList(user_id=a.id, name="Za ispit", share_id=generate_share_id()))
    with pytest.raises(IntegrityError):
        session.flush()


def test_deleting_video_cascades_to_favorites_and_list_items(session, make_user):
    user, video = make_user(), make_video(session)
    fav_list = FavoriteList(user_id=user.id, name="Lista", share_id=generate_share_id(), privacy=ListPrivacy.LINK)
    session.add_all([Favorite(user_id=user.id, video_id=video.id), fav_list])
    session.flush()
    session.add(FavoriteListItem(list_id=fav_list.id, video_id=video.id))
    session.flush()

    session.execute(Video.__table__.delete().where(Video.id == video.id))  # DB-level FK cascade
    session.expire_all()
    assert session.scalars(select(Favorite)).all() == []
    assert session.scalars(select(FavoriteListItem)).all() == []
    assert session.get(FavoriteList, fav_list.id) is not None


def test_deleting_category_keeps_videos(session):
    category = Category(name="Analitika", slug="analitika")
    session.add(category)
    session.flush()
    video = make_video(session, category_id=category.id)
    session.execute(Category.__table__.delete().where(Category.id == category.id))
    session.expire_all()
    assert session.get(Video, video.id).category_id is None


def test_deleting_user_removes_their_data(session, make_user):
    user, admin, video = make_user(), make_user(Role.ADMIN), make_video(session)
    conv = Conversation(user_id=user.id, subject="Pitanje")
    session.add_all([conv, Favorite(user_id=user.id, video_id=video.id)])
    session.flush()
    session.add_all([Message(conversation_id=conv.id, sender_id=user.id, body="Zdravo"),
                     Message(conversation_id=conv.id, sender_id=admin.id, body="Odgovor")])
    session.flush()

    session.delete(user)
    session.flush()
    assert session.scalars(select(Conversation)).all() == []
    assert session.scalars(select(Message)).all() == []
    assert session.scalars(select(Favorite)).all() == []
    assert session.get(Video, video.id) is not None


def test_deleting_admin_keeps_conversation_history(session, make_user):
    user, admin = make_user(), make_user(Role.ADMIN)
    conv = Conversation(user_id=user.id, subject="Pitanje")
    session.add(conv)
    session.flush()
    reply = Message(conversation_id=conv.id, sender_id=admin.id, body="Odgovor")
    session.add(reply)
    session.flush()
    session.execute(User.__table__.delete().where(User.id == admin.id))
    session.expire_all()
    assert session.get(Message, reply.id).sender_id is None


def test_news_author_cannot_be_deleted_while_articles_exist(session, make_user):
    admin = make_user(Role.ADMIN)
    session.add(News(title="Vest", slug="vest", body="Tekst", author_id=admin.id))
    session.flush()
    with pytest.raises(IntegrityError):
        session.execute(User.__table__.delete().where(User.id == admin.id))


def test_scheduled_news_requires_publish_date(session, make_user):
    admin = make_user(Role.ADMIN)
    session.add(News(title="Zakazano", slug="zakazano", body="", author_id=admin.id, status=NewsStatus.SCHEDULED))
    with pytest.raises(IntegrityError):
        session.flush()


def test_news_images_ordered_and_deleted_with_article(session, make_user):
    admin = make_user(Role.ADMIN)
    news = News(title="Galerija", slug="galerija", body="", author_id=admin.id)
    news.images = [NewsImage(file_path="b.jpg", sort_order=2), NewsImage(file_path="a.jpg", sort_order=1)]
    session.add(news)
    session.flush()
    session.expire_all()
    assert [i.file_path for i in session.get(News, news.id).images] == ["a.jpg", "b.jpg"]
    session.delete(session.get(News, news.id))
    session.flush()
    assert session.scalars(select(NewsImage)).all() == []


def test_empty_message_rejected(session, make_user):
    user = make_user()
    conv = Conversation(user_id=user.id, subject="Tema")
    session.add(conv)
    session.flush()
    session.add(Message(conversation_id=conv.id, sender_id=user.id, body=""))
    with pytest.raises(IntegrityError):
        session.flush()
