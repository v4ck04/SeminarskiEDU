"""Application exceptions.

Exceptions carry an i18n message key, not display text, so the UI layer
always shows the Serbian string from `i18n.sr_latn`.
"""

from __future__ import annotations

from typing import Any


class AppError(Exception):
    """Base class for expected, user-facing errors."""

    message_key: str = "errors.generic"

    def __init__(self, message_key: str | None = None, **params: Any) -> None:
        self.message_key = message_key or self.message_key
        self.params = params
        super().__init__(self.message_key)


class ValidationError(AppError):
    """One or more input fields are invalid.

    `field_errors` maps a field name to an i18n message key.
    """

    message_key = "errors.validation"

    def __init__(self, field_errors: dict[str, str] | None = None, message_key: str | None = None) -> None:
        self.field_errors = field_errors or {}
        super().__init__(message_key)


class NotFoundError(AppError):
    message_key = "errors.not_found"


class PermissionDeniedError(AppError):
    message_key = "errors.permission_denied"


class AuthenticationError(AppError):
    message_key = "auth.invalid_credentials"


class ConflictError(AppError):
    message_key = "errors.conflict"


class ExternalServiceError(AppError):
    message_key = "errors.external_service"
