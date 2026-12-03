"""AuthService: registration, login, lockout, sessions, Google linking, profile, passwords."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest

from config.settings import get_settings
from core.enums import Role
from core.exceptions import AuthenticationError, NotFoundError, PermissionDeniedError, ValidationError
from database.connection import session_scope
from models import ActivityLog, User, UserSession
from services.auth_service import LOCKOUT_MINUTES, MAX_FAILED_LOGINS, AuthService
from utils import security
from utils.security import hash_password, hash_token

PASSWORD = "Sigurna1lozinka"


@pytest.fixture(autouse=True)
def fast_bcrypt(monkeypatch):
    monkeypatch.setattr(security, "BCRYPT_ROUNDS", 4)


@pytest.fixture
def auth(db) -> AuthService:
    return AuthService(get_settings())


def register(auth: AuthService, email: str = "milica@primer.rs", name: str = "Milica Đorđević"):
    return auth.register(name, email, PASSWORD, PASSWORD)


def load_user(email: str) -> User:
    with session_scope() as s:
        user = s.query(User).filter_by(email=email).one()
        s.expunge(user)
        return user


# --- registration -------------------------------------------------------------
def test_register_creates_user_session_and_activity(auth):
    result = register(auth, email="  Milica@Primer.RS ")
    assert result.user.email == "milica@primer.rs"
    assert result.user.full_name == "Milica Đorđević"
    assert result.user.role == Role.USER
    assert result.token and len(result.token) > 30
    with session_scope() as s:
        user = s.query(User).one()
        assert user.password_hash and user.password_hash != PASSWORD
        session = s.query(UserSession).one()
        assert session.token_hash == hash_token(result.token)  # raw token is never stored
        assert s.query(ActivityLog).filter_by(action="user.registered").count() == 1


def test_register_validation_errors(auth):
    with pytest.raises(ValidationError) as exc:
        auth.register("A", "nije-imejl", "kratka", "drugacija")
    errors = exc.value.field_errors
    assert set(errors) == {"full_name", "email", "password", "password_confirm"}
    assert errors["password_confirm"] == "validation.password_mismatch"


def test_register_requires_confirmation(auth):
    with pytest.raises(ValidationError) as exc:
        auth.register("Petar Petrović", "petar@primer.rs", PASSWORD, "")
    assert exc.value.field_errors == {"password_confirm": "validation.required"}


def test_register_duplicate_email_is_rejected(auth):
    register(auth)
    with pytest.raises(ValidationError) as exc:
        register(auth, email="MILICA@primer.rs")
    assert exc.value.field_errors == {"email": "auth.email_taken"}


# --- login ----------------------------------------------------------------------
def test_login_success_resets_counters(auth):
    register(auth)
    with pytest.raises(AuthenticationError):
        auth.login("milica@primer.rs", "pogresna")
    assert load_user("milica@primer.rs").failed_login_count == 1
    result = auth.login("MILICA@primer.rs", PASSWORD)
    assert result.user.email == "milica@primer.rs"
    user = load_user("milica@primer.rs")
    assert user.failed_login_count == 0
    assert user.last_login_at is not None


def test_login_unknown_email_gives_generic_error(auth):
    with pytest.raises(AuthenticationError) as exc:
        auth.login("nepostojeci@primer.rs", PASSWORD)
    assert exc.value.message_key == "auth.invalid_credentials"


def test_login_validation(auth):
    with pytest.raises(ValidationError) as exc:
        auth.login("", "")
    assert set(exc.value.field_errors) == {"email", "password"}


def test_lockout_after_repeated_failures(auth):
    register(auth)
    for _ in range(MAX_FAILED_LOGINS):
        with pytest.raises(AuthenticationError) as exc:
            auth.login("milica@primer.rs", "pogresna")
        assert exc.value.message_key == "auth.invalid_credentials"
    # Even the correct password is refused while locked.
    with pytest.raises(AuthenticationError) as exc:
        auth.login("milica@primer.rs", PASSWORD)
    assert exc.value.message_key == "auth.account_locked"
    assert 1 <= exc.value.params["minutes"] <= LOCKOUT_MINUTES + 1


def test_lock_expires(auth):
    register(auth)
    with session_scope() as s:
        user = s.query(User).one()
        user.locked_until = datetime.now(timezone.utc) - timedelta(seconds=1)
    assert auth.login("milica@primer.rs", PASSWORD).user.email == "milica@primer.rs"


def test_inactive_account_cannot_log_in(auth):
    register(auth)
    with session_scope() as s:
        s.query(User).one().is_active = False
    with pytest.raises(AuthenticationError) as exc:
        auth.login("milica@primer.rs", PASSWORD)
    assert exc.value.message_key == "auth.account_inactive"


def test_google_only_account_cannot_use_password_login(auth):
    auth.google_sign_in("g-1", "jovan@primer.rs", True, "Jovan")
    with pytest.raises(AuthenticationError):
        auth.login("jovan@primer.rs", "bilo-sta-123")


# --- sessions -------------------------------------------------------------------
def test_resolve_and_logout(auth):
    token = register(auth).token
    assert auth.resolve_session(token).email == "milica@primer.rs"
    assert auth.resolve_session("nepoznat-token") is None
    assert auth.resolve_session(None) is None
    auth.logout(token)
    assert auth.resolve_session(token) is None


def test_expired_session_is_rejected(auth):
    token = register(auth).token
    with session_scope() as s:
        s.query(UserSession).one().expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    assert auth.resolve_session(token) is None


def test_deactivated_user_session_is_rejected(auth):
    token = register(auth).token
    with session_scope() as s:
        s.query(User).one().is_active = False
    assert auth.resolve_session(token) is None


def test_logout_everywhere_keeps_current(auth):
    first = register(auth).token
    second = auth.login("milica@primer.rs", PASSWORD).token
    third = auth.login("milica@primer.rs", PASSWORD).token
    user_id = load_user("milica@primer.rs").id
    assert auth.logout_everywhere(user_id, keep_token=second) == 2
    assert auth.resolve_session(first) is None
    assert auth.resolve_session(third) is None
    assert auth.resolve_session(second) is not None


# --- Google -----------------------------------------------------------------------
def test_google_creates_account_without_password(auth):
    result = auth.google_sign_in("g-42", "Ana@Primer.rs", True, "Ana Anić")
    assert result.user.email == "ana@primer.rs"
    user = load_user("ana@primer.rs")
    assert user.google_sub == "g-42" and user.password_hash is None
    # Second sign-in finds the same account by subject.
    assert auth.google_sign_in("g-42", "ana@primer.rs", True, "Ana").user.id == user.id


def test_google_links_existing_account_only_when_verified(auth):
    register(auth)
    with pytest.raises(AuthenticationError):
        auth.google_sign_in("g-7", "milica@primer.rs", False, "Milica")
    assert load_user("milica@primer.rs").google_sub is None
    result = auth.google_sign_in("g-7", "milica@primer.rs", True, "Milica")
    assert result.user.full_name == "Milica Đorđević"
    assert load_user("milica@primer.rs").google_sub == "g-7"


def test_google_requires_subject_and_email(auth):
    with pytest.raises(AuthenticationError):
        auth.google_sign_in("", "x@primer.rs", True, "X")
    with pytest.raises(AuthenticationError):
        auth.google_sign_in("g-9", None, True, "X")


# --- access checks ------------------------------------------------------------------
def test_require_admin(auth, session, make_user):
    admin = make_user(Role.ADMIN)
    user = make_user()
    inactive_admin = make_user(Role.ADMIN, is_active=False)
    assert AuthService.require_admin(session, admin.id).id == admin.id
    with pytest.raises(PermissionDeniedError) as exc:
        AuthService.require_admin(session, user.id)
    assert exc.value.message_key == "errors.admin_only"
    with pytest.raises(PermissionDeniedError):
        AuthService.require_admin(session, inactive_admin.id)
    with pytest.raises(PermissionDeniedError):
        AuthService.require_admin(session, None)


# --- profile & password ----------------------------------------------------------------
def test_profile_read_and_update(auth):
    user_id = register(auth).user.id
    profile = auth.get_profile(user_id)
    assert profile.has_password and not profile.google_linked
    updated = auth.update_profile(user_id, "  Milica   Đorđević-Šaković ", "  Volim video snimke.  ")
    assert updated.full_name == "Milica Đorđević-Šaković"
    assert auth.get_profile(user_id).bio == "Volim video snimke."
    with pytest.raises(ValidationError) as exc:
        auth.update_profile(user_id, "M", "x" * 501)
    assert set(exc.value.field_errors) == {"full_name", "bio"}
    with pytest.raises(NotFoundError):
        auth.get_profile(9999)


def test_change_password_revokes_other_sessions(auth):
    current = register(auth).token
    other = auth.login("milica@primer.rs", PASSWORD).token
    user_id = load_user("milica@primer.rs").id
    with pytest.raises(ValidationError) as exc:
        auth.change_password(user_id, "pogresna", "NovaLozinka9", "NovaLozinka9", current)
    assert exc.value.field_errors == {"current_password": "profile.wrong_password"}

    auth.change_password(user_id, PASSWORD, "NovaLozinka9", "NovaLozinka9", current)
    assert auth.resolve_session(current) is not None
    assert auth.resolve_session(other) is None
    assert auth.login("milica@primer.rs", "NovaLozinka9").user.id == user_id
    with pytest.raises(AuthenticationError):
        auth.login("milica@primer.rs", PASSWORD)


def test_change_password_validation(auth):
    user_id = register(auth).user.id
    with pytest.raises(ValidationError) as exc:
        auth.change_password(user_id, "", "kratka", "drugo")
    assert set(exc.value.field_errors) == {"current_password", "new_password", "password_confirm"}


def test_google_account_can_set_first_password(auth):
    user_id = auth.google_sign_in("g-5", "nikola@primer.rs", True, "Nikola").user.id
    auth.change_password(user_id, "", "PrvaLozinka1", "PrvaLozinka1")
    assert auth.get_profile(user_id).has_password
    assert auth.login("nikola@primer.rs", "PrvaLozinka1").user.id == user_id


def test_admin_seed_hash_works_with_login(auth):
    with session_scope() as s:
        s.add(User(email="admin@primer.rs", full_name="Admin", role=Role.ADMIN, password_hash=hash_password("AdminLozinka1")))
    assert auth.login("admin@primer.rs", "AdminLozinka1").user.is_admin
