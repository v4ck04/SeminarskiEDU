"""Serbian (sr-Latn-RS) number, date and time formatting.

Implemented directly (no Babel dependency) so output is identical on every
platform Flet runs on.
"""

from __future__ import annotations

import re
from datetime import date, datetime, timezone
from zoneinfo import ZoneInfo

from i18n.sr_latn import STRINGS

_TZ = ZoneInfo("Europe/Belgrade")

# Genitive month names, as used in dates: "3. decembra 2026."
_MONTHS_GENITIVE = (
    "januara", "februara", "marta", "aprila", "maja", "juna",
    "jula", "avgusta", "septembra", "oktobra", "novembra", "decembra",
)
_MONTHS_SHORT = ("jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec")


def set_timezone(name: str) -> None:
    global _TZ
    _TZ = ZoneInfo(name)


def plural_form(count: int) -> int:
    """Index into a (one, few, many) tuple following Serbian plural rules.

    one:  1, 21, 31, … (but not 11)
    few:  2–4, 22–24, … (but not 12–14)
    many: everything else
    """
    n = abs(count)
    if n % 10 == 1 and n % 100 != 11:
        return 0
    if 2 <= n % 10 <= 4 and not 12 <= n % 100 <= 14:
        return 1
    return 2


def format_number(value: int | float, decimals: int = 0) -> str:
    """1284 -> '1.284', 2.5 (decimals=1) -> '2,5'."""
    text = f"{value:,.{decimals}f}"
    return text.replace(",", "\u0000").replace(".", ",").replace("\u0000", ".")


def format_compact_number(value: int) -> str:
    """Compact counts for cards: 950 -> '950', 2400 -> '2,4 hilj.', 1_200_000 -> '1,2 mil.'."""
    if value < 1000:
        return str(value)
    if value < 1_000_000:
        number, suffix = value / 1000, "hilj."
    elif value < 1_000_000_000:
        number, suffix = value / 1_000_000, "mil."
    else:
        number, suffix = value / 1_000_000_000, "mlrd."
    decimals = 0 if number >= 100 or float(number).is_integer() else 1
    text = format_number(number, decimals)
    if text.endswith(",0"):
        text = text[:-2]
    return f"{text} {suffix}"


def to_local(moment: datetime) -> datetime:
    """Convert a datetime to the app timezone. Naive values are treated as UTC."""
    if moment.tzinfo is None:
        moment = moment.replace(tzinfo=timezone.utc)
    return moment.astimezone(_TZ)


def format_date(value: date | datetime, short: bool = False) -> str:
    """'3. decembra 2026.' or, with short=True, '3. dec 2026.'"""
    if isinstance(value, datetime):
        value = to_local(value).date()
    month = _MONTHS_SHORT[value.month - 1] if short else _MONTHS_GENITIVE[value.month - 1]
    return f"{value.day}. {month} {value.year}."


def format_time(value: datetime) -> str:
    return to_local(value).strftime("%H:%M")


def format_datetime(value: datetime) -> str:
    """'3. decembra 2026. u 14:05'"""
    return _s("time.at").format(date=format_date(value), time=format_time(value))


_DATETIME_INPUT_RE = re.compile(r"^\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\.?\s+(\d{1,2})[:.](\d{2})\s*$")


def format_datetime_input(value: datetime) -> str:
    """Value for date/time text fields: '15.12.2026. 18:30' (local time)."""
    return to_local(value).strftime("%d.%m.%Y. %H:%M")


def parse_datetime_input(text: str | None) -> datetime | None:
    """Parse 'DD.MM.GGGG. SS:MM' (local time) into an aware UTC datetime; None if invalid."""
    match = _DATETIME_INPUT_RE.match(text or "")
    if not match:
        return None
    day, month, year, hour, minute = (int(g) for g in match.groups())
    try:
        local = datetime(year, month, day, hour, minute, tzinfo=_TZ)
    except ValueError:
        return None
    return local.astimezone(timezone.utc)


def format_duration(seconds: int | None) -> str:
    """Video length: 767 -> '12:47', 3725 -> '1:02:05'."""
    if not seconds or seconds < 0:
        return ""
    hours, rest = divmod(int(seconds), 3600)
    minutes, secs = divmod(rest, 60)
    if hours:
        return f"{hours}:{minutes:02d}:{secs:02d}"
    return f"{minutes}:{secs:02d}"


def format_relative(value: datetime, now: datetime | None = None) -> str:
    """Relative time for feeds: 'pre 5 dana', 'pre 2 nedelje', 'upravo sada'."""
    now = now or datetime.now(timezone.utc)
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    seconds = int((now - value).total_seconds())
    if seconds < 60:
        return _s("time.just_now")
    minutes = seconds // 60
    if minutes < 60:
        return _plural("time.minutes_ago", minutes)
    hours = minutes // 60
    if hours < 24:
        return _plural("time.hours_ago", hours)
    days = hours // 24
    if days < 7:
        return _plural("time.days_ago", days)
    if days < 30:
        return _plural("time.weeks_ago", days // 7)
    if days < 365:
        return _plural("time.months_ago", max(1, days // 30))
    return _plural("time.years_ago", days // 365)


def format_message_time(value: datetime, now: datetime | None = None) -> str:
    """Chat timestamps: 'danas u 14:05', 'juče u 09:12', '28. novembra 2026. u 10:00'."""
    now_local = to_local(now or datetime.now(timezone.utc))
    local = to_local(value)
    delta_days = (now_local.date() - local.date()).days
    if delta_days == 0:
        return _s("time.today_at").format(time=local.strftime("%H:%M"))
    if delta_days == 1:
        return _s("time.yesterday_at").format(time=local.strftime("%H:%M"))
    return format_datetime(value)


def _s(key: str) -> str:
    value = STRINGS[key]
    assert isinstance(value, str)
    return value


def _plural(key: str, count: int) -> str:
    forms = STRINGS[key]
    assert isinstance(forms, tuple)
    return forms[plural_form(count)].format(count=count)
