import re
from datetime import date, datetime, timedelta, timezone

import pytest

from i18n import (
    format_compact_number,
    format_date,
    format_datetime,
    format_duration,
    format_number,
    format_relative,
    plural_form,
    t,
    tp,
)
from i18n.formatting import format_message_time
from i18n.sr_latn import STRINGS


@pytest.mark.parametrize(
    ("n", "form"),
    [(0, 2), (1, 0), (2, 1), (4, 1), (5, 2), (11, 2), (12, 2), (14, 2), (21, 0), (22, 1), (25, 2), (101, 0), (111, 2), (112, 2)],
)
def test_serbian_plural_rules(n, form):
    assert plural_form(n) == form


def test_plural_strings():
    assert tp("videos.views", 1) == "1 pregled"
    assert tp("videos.views", 3) == "3 pregleda"
    assert tp("messages.unread", 1) == "1 nepročitana"
    assert tp("messages.unread", 2) == "2 nepročitane"
    assert tp("messages.unread", 7) == "7 nepročitanih"
    assert tp("lists.video_count", 1284) == "1.284 videa"


def test_lookup_and_params():
    assert t("nav.home") == "Početna"
    assert t("lists.added", name="Za ispit") == "Video je dodat na listu „Za ispit“."
    assert t("missing.key") == "missing.key"


def test_number_formatting():
    assert format_number(1284) == "1.284"
    assert format_number(2.5, 1) == "2,5"
    assert format_compact_number(950) == "950"
    assert format_compact_number(2400) == "2,4 hilj."
    assert format_compact_number(10000) == "10 hilj."
    assert format_compact_number(1_200_000) == "1,2 mil."


def test_dates_use_genitive_months_and_local_time():
    assert format_date(date(2026, 12, 3)) == "3. decembra 2026."
    assert format_date(date(2026, 3, 1), short=True) == "1. mar 2026."
    # 13:05 UTC is 14:05 in Belgrade (CET, winter)
    assert format_datetime(datetime(2026, 12, 3, 13, 5, tzinfo=timezone.utc)) == "3. decembra 2026. u 14:05"


def test_relative_time():
    now = datetime(2026, 12, 3, 12, 0, tzinfo=timezone.utc)
    assert format_relative(now - timedelta(seconds=20), now) == "upravo sada"
    assert format_relative(now - timedelta(minutes=1), now) == "pre 1 minut"
    assert format_relative(now - timedelta(hours=3), now) == "pre 3 sata"
    assert format_relative(now - timedelta(days=5), now) == "pre 5 dana"
    assert format_relative(now - timedelta(days=15), now) == "pre 2 nedelje"
    assert format_relative(now - timedelta(days=400), now) == "pre 1 godinu"


def test_message_time():
    now = datetime(2026, 12, 3, 12, 0, tzinfo=timezone.utc)
    assert format_message_time(now - timedelta(hours=1), now) == "danas u 12:00"
    assert format_message_time(now - timedelta(days=1), now) == "juče u 13:00"


def test_duration():
    assert format_duration(767) == "12:47"
    assert format_duration(3725) == "1:02:05"
    assert format_duration(None) == ""


def test_catalog_has_no_cyrillic_and_no_common_croatian_forms():
    texts = [v for value in STRINGS.values() for v in (value if isinstance(value, tuple) else (value,))]
    joined = "\n".join(texts)
    assert not re.search(r"[Ѐ-ӿ]", joined), "Cyrillic found; UI must be Latin script"
    for word in ("tjedan", "obavijest", "lozinku je", "uspješno", "video zapis", "korisnik je dodan", "sigurnosn"):
        assert word not in joined.lower(), word


def test_plural_entries_have_three_forms():
    for key, value in STRINGS.items():
        if isinstance(value, tuple):
            assert len(value) == 3, key


def test_every_literal_key_used_in_code_exists():
    """Catches typos such as t("videos.titel") that would show a raw key in the UI."""
    import re
    from pathlib import Path

    from i18n.sr_latn import STRINGS

    root = Path(__file__).resolve().parents[2]
    pattern = re.compile(r"""\b(?:t|tp|field_error|empty_state|AuthenticationError|ValidationError|ExternalServiceError|NotFoundError|PermissionDeniedError|AppError)\(\s*["']([a-z_]+\.[a-z0-9_.]+)["']""")
    missing = set()
    for path in root.rglob("*.py"):
        if ".venv" in path.parts or "tests" in path.parts or "migrations" in path.parts:
            continue
        for key in pattern.findall(path.read_text(encoding="utf-8")):
            if key not in STRINGS:
                missing.add(f"{path.relative_to(root)}: {key}")
    assert not missing, sorted(missing)
