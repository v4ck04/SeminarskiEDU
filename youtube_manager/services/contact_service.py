"""Public contact form."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select

from config.settings import Settings
from core.exceptions import ValidationError
from database.connection import session_scope
from models import ContactSubmission
from repositories.activity_repository import ActivityRepository
from utils.helpers import normalize_whitespace
from utils.validators import validate_email, validate_length

RATE_LIMIT_COUNT = 3
RATE_LIMIT_WINDOW = timedelta(minutes=15)
MESSAGE_MIN, MESSAGE_MAX = 10, 5000


class ContactService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def submit(self, name: str, email: str, subject: str, message: str, user_id: int | None = None) -> int:
        name = normalize_whitespace(name or "")
        email = (email or "").strip().lower()
        subject = normalize_whitespace(subject or "")
        message = (message or "").strip()
        errors: dict[str, str] = {}
        if err := validate_length(name, max_length=120, min_length=2):
            errors["name"] = err
        if err := validate_email(email):
            errors["email"] = err
        if err := validate_length(subject, max_length=150, min_length=3):
            errors["subject"] = err
        if err := validate_length(message, max_length=MESSAGE_MAX, min_length=MESSAGE_MIN):
            errors["message"] = err
        if errors:
            raise ValidationError(errors)

        with session_scope() as s:
            since = datetime.now(timezone.utc) - RATE_LIMIT_WINDOW
            recent = s.scalar(
                select(func.count()).select_from(ContactSubmission)
                .where(ContactSubmission.email == email, ContactSubmission.created_at >= since)
            ) or 0
            if recent >= RATE_LIMIT_COUNT:
                raise ValidationError({"message": "contact.rate_limited"})
            submission = ContactSubmission(name=name, email=email, subject=subject, message=message, user_id=user_id)
            s.add(submission)
            s.flush()
            ActivityRepository(s).log("contact.received", user_id, "contact", submission.id, subject)
            return submission.id
