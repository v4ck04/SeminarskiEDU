import pytest

from utils.helpers import slugify, truncate
from utils.security import (
    decrypt_secret,
    encrypt_secret,
    generate_password,
    generate_share_id,
    hash_password,
    hash_token,
    verify_password,
)
from utils.validators import extract_youtube_id, validate_email, validate_password


def test_password_hash_roundtrip():
    hashed = hash_password("Lozinka123")
    assert hashed.startswith("$2b$12$") and "Lozinka123" not in hashed
    assert verify_password("Lozinka123", hashed)
    assert not verify_password("lozinka123", hashed)
    assert not verify_password("Lozinka123", None)
    assert not verify_password("Lozinka123", "not-a-hash")


def test_long_passwords_use_every_character():
    base = "a1" * 50
    hashed = hash_password(base + "X")
    assert verify_password(base + "X", hashed)
    assert not verify_password(base + "Y", hashed)


def test_generated_values():
    password = generate_password()
    assert validate_password(password) is None and len(password) == 16
    assert len(generate_share_id()) == 22
    assert len(hash_token("abc")) == 64


def test_secret_encryption():
    token = encrypt_secret("refresh-token", "kljuc-1")
    assert "refresh-token" not in token
    assert decrypt_secret(token, "kljuc-1") == "refresh-token"
    assert decrypt_secret(token, "drugi-kljuc") is None


@pytest.mark.parametrize(("value", "error"), [
    ("ana@primer.rs", None), ("Ana.Petrovic+yt@gmail.com", None), ("", "validation.required"),
    ("ana@primer", "validation.email"), ("ana primer.rs", "validation.email"), ("ana@@primer.rs", "validation.email"),
])
def test_email_validation(value, error):
    assert validate_email(value) == error


@pytest.mark.parametrize(("value", "error"), [
    ("Lozinka1", None), ("kratka1", "validation.password_length"), ("samoslova", "validation.password_strength"),
    ("12345678", "validation.password_strength"), ("", "validation.required"),
])
def test_password_validation(value, error):
    assert validate_password(value) == error


@pytest.mark.parametrize("value", [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ", "youtube.com/watch?v=dQw4w9WgXcQ&t=10s", "https://youtu.be/dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ", "https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
])
def test_youtube_id_extraction(value):
    assert extract_youtube_id(value) == "dQw4w9WgXcQ"


@pytest.mark.parametrize("value", ["https://vimeo.com/123", "https://youtube.com/watch?v=short", "", "https://evil.com/watch?v=dQw4w9WgXcQ"])
def test_youtube_id_rejects_other_urls(value):
    assert extract_youtube_id(value) is None


def test_slugify_serbian():
    assert slugify("Šta je novo u 2026?") == "sta-je-novo-u-2026"
    assert slugify("Đorđe i Ćirić: žuta čaša") == "djordje-i-ciric-zuta-casa"
    assert slugify("!!!") == "stavka"


def test_truncate():
    assert truncate("kratko", 10) == "kratko"
    assert truncate("ovo je dugačak tekst", 10) == "ovo je du…"


def test_fold_for_search():
    from utils.helpers import fold_for_search

    assert fold_for_search("Ćevapi u  ĐAKOVICI, Šabac & Žabalj!") == "cevapi u djakovici, sabac & zabalj!"
    assert fold_for_search(None) == ""
    assert fold_for_search("čćšžđ ČĆŠŽĐ") == "ccszdj ccszdj"
