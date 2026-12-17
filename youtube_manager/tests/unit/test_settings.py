import json

import pytest

from config.settings import SettingsError, load_settings


def test_defaults_are_serbian_and_safe():
    s = load_settings()
    assert s.app_name == "JutjubAnaliza"
    assert s.locale == "sr-Latn-RS"
    assert s.timezone == "Europe/Belgrade"
    assert not s.is_production
    assert s.google.enabled is False
    assert s.admins == ()


def test_production_requires_strong_secret(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    with pytest.raises(SettingsError):
        load_settings()
    monkeypatch.setenv("SECRET_KEY", "short")
    with pytest.raises(SettingsError):
        load_settings()
    monkeypatch.setenv("SECRET_KEY", "x" * 40)
    assert load_settings().is_production


def test_admin_seeds_from_env(monkeypatch):
    monkeypatch.setenv("ADMIN_1_EMAIL", "Prvi@Primer.rs")
    monkeypatch.setenv("ADMIN_1_PASSWORD", "Lozinka123")
    monkeypatch.setenv("ADMIN_2_EMAIL", "drugi@primer.rs")
    admins = load_settings().admins
    assert [a.email for a in admins] == ["prvi@primer.rs", "drugi@primer.rs"]
    assert admins[0].password == "Lozinka123"
    assert admins[1].password is None


def test_google_oauth_from_client_secret_file(monkeypatch, tmp_path):
    secret = tmp_path / "client_secret_test.json"
    secret.write_text(json.dumps({"web": {"client_id": "abc.apps.googleusercontent.com", "client_secret": "s3cr3t"}}))
    monkeypatch.setenv("GOOGLE_CLIENT_SECRET_FILE", str(secret))
    google = load_settings().google
    assert google.enabled
    assert google.client_id == "abc.apps.googleusercontent.com"
    assert google.redirect_url == "http://localhost:8550/oauth_callback"


def test_missing_client_secret_file_is_an_error(monkeypatch, tmp_path):
    monkeypatch.setenv("GOOGLE_CLIENT_SECRET_FILE", str(tmp_path / "missing.json"))
    with pytest.raises(SettingsError):
        load_settings()
