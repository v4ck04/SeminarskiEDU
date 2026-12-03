"""MessageService: access rules, unread counters, archiving, rate limits."""

from __future__ import annotations

import pytest

from config.settings import get_settings
from core.enums import Role
from core.exceptions import PermissionDeniedError, ValidationError
from services import message_service
from services.message_service import MessageService


@pytest.fixture
def messages(db) -> MessageService:
    return MessageService(get_settings())


@pytest.fixture
def people(make_user, session):
    user = make_user(Role.USER, full_name="Milica Jovanović")
    other = make_user(Role.USER)
    admin = make_user(Role.ADMIN, full_name="Admin Jedan")
    admin2 = make_user(Role.ADMIN, full_name="Admin Dva")
    session.commit()
    return user.id, other.id, admin.id, admin2.id


def test_conversation_flow_and_unread(messages, people):
    user, _, admin, admin2 = people
    conv = messages.start_conversation(user, "Predlog za video", "Snimite đuveč!")
    assert messages.unread_count(admin) == 1 and messages.unread_count(admin2) == 1
    assert messages.unread_count(user) == 0

    detail = messages.get_conversation(admin, conv)  # reading marks the user's message read
    assert detail.messages[0].from_user and not detail.messages[0].mine
    assert messages.unread_count(admin2) == 0

    messages.send(admin, conv, "Hvala, uskoro!")
    assert messages.unread_count(user) == 1
    summaries = messages.my_conversations(user)
    assert summaries[0].unread == 1 and summaries[0].preview == "Hvala, uskoro!"
    detail = messages.get_conversation(user, conv)
    assert [m.mine for m in detail.messages] == [True, False]
    assert messages.unread_count(user) == 0
    assert detail.messages[0].read_at is not None  # the user sees the admin read it


def test_other_users_cannot_read(messages, people):
    user, other, _, _ = people
    conv = messages.start_conversation(user, "Privatno pitanje", "Tekst")
    with pytest.raises(PermissionDeniedError):
        messages.get_conversation(other, conv)
    with pytest.raises(PermissionDeniedError):
        messages.send(other, conv, "Upad")


def test_validation(messages, people):
    user, *_ = people
    with pytest.raises(ValidationError) as err:
        messages.start_conversation(user, "a", "  ")
    assert set(err.value.field_errors) == {"subject", "body"}


def test_archive_and_reopen_on_new_message(messages, people):
    user, _, admin, _ = people
    conv = messages.start_conversation(user, "Pitanje o listi", "Kako da podelim listu?")
    messages.set_archived(admin, conv, True)
    assert messages.admin_conversations(admin, "open").total == 0
    assert messages.admin_conversations(admin, "archived").total == 1
    messages.send(user, conv, "Još jedno pitanje")
    assert messages.admin_conversations(admin, "open").total == 1
    assert messages.admin_conversations(admin, "unread").total == 1
    with pytest.raises(PermissionDeniedError):
        messages.set_archived(user, conv, True)


def test_admin_search_and_start_with_user(messages, people):
    user, _, admin, _ = people
    conv = messages.start_conversation(admin, "Vaš nalog", "Pozdrav od administratora", target_user_id=user)
    assert messages.my_conversations(user)[0].id == conv
    assert messages.unread_count(user) == 1
    assert messages.admin_conversations(admin, "all", "milica").total == 1
    assert messages.admin_conversations(admin, "all", "nepostoji").total == 0
    with pytest.raises(PermissionDeniedError):
        messages.start_conversation(user, "Tuđi razgovor", "Tekst", target_user_id=admin)


def test_rate_limit(messages, people, monkeypatch):
    user, *_ = people
    monkeypatch.setattr(message_service, "NEW_CONVERSATIONS_PER_HOUR", 2)
    messages.start_conversation(user, "Prvo pitanje", "Tekst")
    messages.start_conversation(user, "Drugo pitanje", "Tekst")
    with pytest.raises(ValidationError) as err:
        messages.start_conversation(user, "Treće pitanje", "Tekst")
    assert err.value.message_key == "messages.rate_limited"


def test_message_rate_limit_spares_admins(messages, people, monkeypatch):
    user, _, admin, _ = people
    monkeypatch.setattr(message_service, "MESSAGES_PER_10_MIN", 3)
    conv = messages.start_conversation(user, "Pitanje", "Prva")  # counts as a message
    messages.send(user, conv, "Druga")
    messages.send(user, conv, "Treća")
    with pytest.raises(ValidationError) as err:
        messages.send(user, conv, "Četvrta")
    assert err.value.message_key == "messages.rate_limited"
    for i in range(5):  # administrators are never limited
        messages.send(admin, conv, f"Odgovor {i}")


def test_message_body_limits(messages, people):
    user, *_ = people
    conv = messages.start_conversation(user, "Dugačko", "Tekst")
    with pytest.raises(ValidationError):
        messages.send(user, conv, "x" * (message_service.BODY_MAX + 1))
    with pytest.raises(ValidationError):
        messages.send(user, conv, "   ")
