"""Contact form submissions."""

from __future__ import annotations

import pytest

from config.settings import get_settings
from core.exceptions import ValidationError
from database.connection import session_scope
from models import ActivityLog, ContactSubmission
from services.contact_service import RATE_LIMIT_COUNT, ContactService


@pytest.fixture
def contact(db) -> ContactService:
    return ContactService(get_settings())


def send(contact: ContactService, email: str = "Jelena@Primer.rs", **overrides):  # noqa: ANN003, ANN201
    data = {"name": "  Jelena   Đokić ", "email": email, "subject": "Saradnja", "message": "Zdravo, imam predlog za novi video o Šapcu."}
    data.update(overrides)
    return contact.submit(data["name"], data["email"], data["subject"], data["message"], data.get("user_id"))


def test_submit_stores_normalized_message(contact):
    submission_id = send(contact)
    with session_scope() as s:
        row = s.get(ContactSubmission, submission_id)
        assert (row.name, row.email, row.subject) == ("Jelena Đokić", "jelena@primer.rs", "Saradnja")
        assert row.message.endswith("Šapcu.")
        assert row.status.value == "new" and row.user_id is None
        assert s.query(ActivityLog).filter_by(action="contact.received", entity_id=submission_id).count() == 1


def test_submit_validation(contact):
    with pytest.raises(ValidationError) as exc:
        contact.submit("J", "nije-imejl", "ok", "kratko")
    assert exc.value.field_errors == {
        "name": "validation.too_short",
        "email": "validation.email",
        "subject": "validation.too_short",
        "message": "validation.too_short",
    }
    with pytest.raises(ValidationError) as exc:
        send(contact, message="x" * 5001)
    assert exc.value.field_errors == {"message": "validation.too_long"}


def test_rate_limit_per_email(contact):
    for _ in range(RATE_LIMIT_COUNT):
        send(contact)
    with pytest.raises(ValidationError) as exc:
        send(contact, email="JELENA@primer.rs")
    assert exc.value.field_errors == {"message": "contact.rate_limited"}
    send(contact, email="drugi@primer.rs")  # other senders are unaffected
