"""Localization helpers. The application locale is Serbian Latin (sr-Latn-RS)."""

from i18n.formatting import (
    format_compact_number,
    format_date,
    format_datetime,
    format_datetime_input,
    format_duration,
    format_number,
    format_relative,
    parse_datetime_input,
    plural_form,
)
from i18n.translator import t, tp

LOCALE = "sr-Latn-RS"

__all__ = [
    "LOCALE",
    "format_compact_number",
    "format_date",
    "format_datetime",
    "format_datetime_input",
    "format_duration",
    "format_number",
    "format_relative",
    "parse_datetime_input",
    "plural_form",
    "t",
    "tp",
]
