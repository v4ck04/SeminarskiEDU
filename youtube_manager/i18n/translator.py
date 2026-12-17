"""String lookup for the Serbian UI catalog."""

from __future__ import annotations

from typing import Any

from core.logger import get_logger
from i18n.formatting import format_number, plural_form
from i18n.sr_latn import STRINGS

_log = get_logger("i18n")


def t(key: str, **params: Any) -> str:
    """Return the Serbian string for `key`, formatted with `params`.

    A missing key is logged and the key itself is returned so the gap is
    visible during development instead of crashing the UI.
    """
    value = STRINGS.get(key)
    if value is None:
        _log.warning("Missing translation key: %s", key)
        return key
    if isinstance(value, tuple):
        count = params.get("count", 0)
        value = value[plural_form(int(count))]
    if params:
        try:
            return value.format(**params)
        except (KeyError, IndexError):
            _log.warning("Bad params %s for translation key %s", params, key)
            return value
    return value


def tp(key: str, count: int, **params: Any) -> str:
    """Plural-aware lookup; `{count}` is rendered with Serbian digit grouping."""
    value = STRINGS.get(key)
    if not isinstance(value, tuple):
        return t(key, count=format_number(count), **params)
    template = value[plural_form(count)]
    return template.format(count=format_number(count), **params)
