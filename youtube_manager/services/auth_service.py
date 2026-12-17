"""Authentication, sessions, profile and password management.

All methods are synchronous and do their own transaction; the UI calls them
through `asyncio.to_thread` because bcrypt is deliberately slow.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from config.settings import Settings
from core.enums import Role
from core.exceptions import AuthenticationError, ConflictError, NotFoundError, PermissionDeniedError, ValidationError
from core.logger import get_logger
from database.connection import session_scope
from models import User, UserSession
from repositories.activity_repository import ActivityRepository
from repositories.user_repository import SessionRepository, UserRepository
from services.dto import AuthResult, Profile, SessionUser
from utils.helpers import normalize_whitespace
from utils.security import dummy_verify, generate_token, hash_password, hash_token, verify_password
from utils.validators import validate_email, validate_length, validate_password

MAX_FAILED_LOGINS = 5
LOCKOUT_MINUTES = 15
_SESSION_TOUCH_INTERVAL = timedelta(minutes=5)

log = get_logger("auth")


def _now() -> datetime:
    return datetime.now(timezone.utc)


def to_session_user(user: User) -> SessionUser:
    return SessionUser(id=user.id, email=user.email, full_name=user.full_name, role=user.role, avatar_path=user.avatar_path)


class AuthService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    # --- registration & login ----------------------------------------------
    def register(self, full_name: str, email: str, password: str, password_confirm: str) -> AuthResult:
        full_name = normalize_whitespace(full_name or "")
        email = (email or "").strip().lower()
        errors: dict[str, str] = {}
        if err := validate_length(full_name, max_length=120, min_length=2):
            errors["full_name"] = err
        if err := validate_email(email):
            errors["email"] = err
        if err := validate_password(password):
            errors["password"] = err
        if not password_confirm:
            errors["password_confirm"] = "validation.required"
        elif password and password != password_confirm:
            errors["password_confirm"] = "validation.password_mismatch"
        if errors:
            raise ValidationError(errors)

        password_hash = hash_password(password)
        with session_scope() as s:
            users = UserRepository(s)
            if users.by_email(email):
                raise ValidationError({"email": "auth.email_taken"})
            user = users.add(User(email=email, full_name=full_name, password_hash=password_hash, role=Role.USER, last_login_at=_now()))
            ActivityRepository(s).log("user.registered", user.id, "user", user.id, full_name)
            token = self._create_session(s, user)
            return AuthResult(to_session_user(user), token)

    def login(self, email: str, password: str) -> AuthResult:
        email = (email or "").strip().lower()
        errors: dict[str, str] = {}
        if err := validate_email(email):
            errors["email"] = err
        if not password:
            errors["password"] = "validation.required"
        if errors:
            raise ValidationError(errors)

        with session_scope() as s:
            users = UserRepository(s)
            user = users.by_email(email)
            if user is None:
                dummy_verify(password)
                raise AuthenticationError("auth.invalid_credentials")

            now = _now()
            if user.locked_until and user.locked_until > now:
                minutes = max(1, int((user.locked_until - now).total_seconds() // 60) + 1)
                raise AuthenticationError("auth.account_locked", minutes=minutes)

            if not verify_password(password, user.password_hash):
                user.failed_login_count += 1
                if user.failed_login_count >= MAX_FAILED_LOGINS:
                    user.failed_login_count = 0
                    user.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
                    log.warning("Account locked after failed logins: user_id=%s", user.id)
                # Commit the counter even though we raise.
                s.commit()
                raise AuthenticationError("auth.invalid_credentials")

            if not user.is_active:
                raise AuthenticationError("auth.account_inactive")

            user.failed_login_count = 0
            user.locked_until = None
            user.last_login_at = now
            token = self._create_session(s, user)
            return AuthResult(to_session_user(user), token)

    def google_sign_in(self, google_sub: str, email: str | None, email_verified: bool, full_name: str | None) -> AuthResult:
        """Sign in or register through Google. Links to an existing account only for a verified email."""
        if not google_sub:
            raise AuthenticationError("auth.google_failed")
        email = (email or "").strip().lower()
        with session_scope() as s:
            users = UserRepository(s)
            user = users.by_google_sub(google_sub)
            if user is None and email and email_verified:
                user = users.by_email(email)
                if user is not None:
                    user.google_sub = google_sub
            if user is None:
                if not email or not email_verified or validate_email(email):
                    raise AuthenticationError("auth.google_failed")
                name = normalize_whitespace(full_name or "") or email.split("@")[0]
                user = users.add(User(email=email, full_name=name[:120], password_hash=None, role=Role.USER, google_sub=google_sub))
                ActivityRepository(s).log("user.registered", user.id, "user", user.id, user.full_name)
            if not user.is_active:
                raise AuthenticationError("auth.account_inactive")
            user.last_login_at = _now()
            user.failed_login_count, user.locked_until = 0, None
            token = self._create_session(s, user)
            return AuthResult(to_session_user(user), token)

    # --- sessions -----------------------------------------------------------
    def _create_session(self, s, user: User) -> str:  # noqa: ANN001
        token = generate_token()
        SessionRepository(s).add(
            UserSession(user_id=user.id, token_hash=hash_token(token), expires_at=_now() + timedelta(days=self.settings.session_days))
        )
        return token

    def resolve_session(self, token: str | None) -> SessionUser | None:
        """Return the user for a valid, unexpired, unrevoked session of an active account."""
        if not token:
            return None
        with session_scope() as s:
            session = SessionRepository(s).by_token_hash(hash_token(token))
            now = _now()
            if session is None or session.revoked_at is not None or session.expires_at <= now:
                return None
            user = session.user
            if not user.is_active:
                return None
            if session.last_seen_at is None or now - session.last_seen_at > _SESSION_TOUCH_INTERVAL:
                session.last_seen_at = now
            return to_session_user(user)

    def logout(self, token: str | None) -> None:
        if not token:
            return
        with session_scope() as s:
            session = SessionRepository(s).by_token_hash(hash_token(token))
            if session and session.revoked_at is None:
                session.revoked_at = _now()

    def logout_everywhere(self, user_id: int, keep_token: str | None = None) -> int:
        with session_scope() as s:
            repo = SessionRepository(s)
            keep = repo.by_token_hash(hash_token(keep_token)) if keep_token else None
            count = repo.revoke_all_for_user(user_id, _now())
            if keep is not None:
                keep.revoked_at = None
                count -= 1
            return count

    # --- access checks used by other services --------------------------------
    @staticmethod
    def require_active_user(s, user_id: int | None) -> User:  # noqa: ANN001
        """Load the acting user from the DB; refuses missing or deactivated accounts."""
        if user_id is None:
            raise PermissionDeniedError("auth.login_required")
        user = UserRepository(s).get(user_id)
        if user is None or not user.is_active:
            raise PermissionDeniedError("auth.session_expired")
        return user

    @classmethod
    def require_admin(cls, s, user_id: int | None) -> User:  # noqa: ANN001
        user = cls.require_active_user(s, user_id)
        if user.role != Role.ADMIN:
            raise PermissionDeniedError("errors.admin_only")
        return user

    # --- profile ------------------------------------------------------------
    def get_profile(self, user_id: int) -> Profile:
        with session_scope() as s:
            user = UserRepository(s).get(user_id)
            if user is None:
                raise NotFoundError()
            return Profile(
                id=user.id,
                email=user.email,
                full_name=user.full_name,
                role=user.role,
                bio=user.bio,
                avatar_path=user.avatar_path,
                created_at=user.created_at,
                last_login_at=user.last_login_at,
                has_password=user.password_hash is not None,
                google_linked=user.google_sub is not None,
            )

    def update_profile(self, user_id: int, full_name: str, bio: str | None) -> SessionUser:
        full_name = normalize_whitespace(full_name or "")
        bio = (bio or "").strip() or None
        errors: dict[str, str] = {}
        if err := validate_length(full_name, max_length=120, min_length=2):
            errors["full_name"] = err
        if bio and (err := validate_length(bio, max_length=500, required=False)):
            errors["bio"] = err
        if errors:
            raise ValidationError(errors)
        with session_scope() as s:
            user = self.require_active_user(s, user_id)
            user.full_name = full_name
            user.bio = bio
            return to_session_user(user)

    def change_password(self, user_id: int, current: str, new: str, confirm: str, keep_token: str | None = None) -> None:
        errors: dict[str, str] = {}
        if err := validate_password(new):
            errors["new_password"] = err
        if not confirm:
            errors["password_confirm"] = "validation.required"
        elif new and new != confirm:
            errors["password_confirm"] = "validation.password_mismatch"
        with session_scope() as s:
            user = self.require_active_user(s, user_id)
            # Accounts created through Google have no password yet and may set one.
            if user.password_hash is not None:
                if not current:
                    errors["current_password"] = "validation.required"
                elif not verify_password(current, user.password_hash):
                    errors["current_password"] = "profile.wrong_password"
            if errors:
                raise ValidationError(errors)
            user.password_hash = hash_password(new)
        # A changed password signs out every other device.
        self.logout_everywhere(user_id, keep_token=keep_token)


__all__ = ["AuthService", "ConflictError", "to_session_user"]
