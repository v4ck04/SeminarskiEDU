"""Secrets never reach Git, and no password is hardcoded in the source."""

from __future__ import annotations

import re
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
REPO = ROOT.parent


def _tracked_files() -> list[Path]:
    try:
        out = subprocess.run(["git", "ls-files"], cwd=REPO, capture_output=True, text=True, check=True).stdout
    except (OSError, subprocess.CalledProcessError):
        pytest.skip("git is not available")
    return [REPO / line for line in out.splitlines() if line]


def test_gitignore_covers_secret_files():
    ignore = (ROOT / ".gitignore").read_text(encoding="utf-8")
    for pattern in (".env", "client_secret*.json", "data/*", "assets/uploads/*"):
        assert pattern in ignore


def test_no_secret_files_are_tracked():
    names = [p.name for p in _tracked_files()]
    assert not [n for n in names if n == ".env" or (n.startswith(".env.") and n != ".env.example")]
    assert not [n for n in names if n.startswith("client_secret") and n.endswith(".json")]


SECRET_PATTERNS = [
    re.compile(r"GOCSPX-[A-Za-z0-9_-]{10,}"),  # Google OAuth client secret
    re.compile(r"AIza[0-9A-Za-z_-]{35}"),  # Google API key
    re.compile(r"-----BEGIN (RSA |EC )?PRIVATE KEY-----"),
]


def test_no_credentials_in_tracked_text_files():
    leaks = []
    for path in _tracked_files():
        if path.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp", ".ico", ".gif"} or not path.is_file():
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        leaks += [f"{path.relative_to(REPO)}: {p.pattern}" for p in SECRET_PATTERNS if p.search(text)]
    assert leaks == []


def test_env_example_has_no_values_for_secrets():
    example = (ROOT / ".env.example").read_text(encoding="utf-8")
    for line in example.splitlines():
        key, _, value = line.partition("=")
        if re.search(r"SECRET|PASSWORD|API_KEY|ENCRYPTION_KEY", key) and not key.lstrip().startswith("#"):
            assert value.strip() == "", f"{key} must be empty in .env.example"
