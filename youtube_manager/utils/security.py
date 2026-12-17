"""Password hashing, tokens and secret encryption."""

from __future__ import annotations

import base64
import hashlib
import secrets
import string

import bcrypt
from cryptography.fernet import Fernet, InvalidToken

BCRYPT_ROUNDS = 12
_BCRYPT_MAX_BYTES = 72


def _password_bytes(password: str) -> bytes:
    # bcrypt only uses the first 72 bytes; pre-hash longer inputs so the full
    # password always counts (and bcrypt>=5 does not raise on long input).
    raw = password.encode("utf-8")
    if len(raw) > _BCRYPT_MAX_BYTES:
        raw = base64.b64encode(hashlib.sha256(raw).digest())
    return raw


def hash_password(password: str) -> str:
    return bcrypt.hashpw(_password_bytes(password), bcrypt.gensalt(rounds=BCRYPT_ROUNDS)).decode("ascii")


def verify_password(password: str, password_hash: str | None) -> bool:
    if not password_hash:
        return False
    try:
        return bcrypt.checkpw(_password_bytes(password), password_hash.encode("ascii"))
    except ValueError:
        return False


_dummy_hash: str | None = None


def dummy_verify(password: str) -> None:
    """Spend the same time as a real check, so unknown emails cannot be detected by timing."""
    global _dummy_hash
    if _dummy_hash is None:
        _dummy_hash = hash_password(secrets.token_urlsafe(16))
    verify_password(password, _dummy_hash)


def generate_password(length: int = 16) -> str:
    """Strong random password with at least one letter and one digit."""
    alphabet = string.ascii_letters + string.digits + "-_.!@#"
    while True:
        password = "".join(secrets.choice(alphabet) for _ in range(length))
        if any(c.isalpha() for c in password) and any(c.isdigit() for c in password):
            return password


def generate_token(nbytes: int = 32) -> str:
    """URL-safe random token (session tokens)."""
    return secrets.token_urlsafe(nbytes)


def generate_share_id() -> str:
    """22-character unguessable identifier for shared favorite lists."""
    return secrets.token_urlsafe(16)


def hash_token(token: str) -> str:
    """Sessions store only this SHA-256 digest, never the raw token."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _fernet(secret_key: str) -> Fernet:
    key = base64.urlsafe_b64encode(hashlib.sha256(("vackoyt-fernet:" + secret_key).encode("utf-8")).digest())
    return Fernet(key)


def encrypt_secret(value: str, secret_key: str) -> str:
    return _fernet(secret_key).encrypt(value.encode("utf-8")).decode("ascii")


def decrypt_secret(token: str, secret_key: str) -> str | None:
    """Returns None if the value cannot be decrypted (e.g. SECRET_KEY changed)."""
    try:
        return _fernet(secret_key).decrypt(token.encode("ascii")).decode("utf-8")
    except (InvalidToken, ValueError):
        return None
