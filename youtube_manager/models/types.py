"""Portable column helpers."""

from __future__ import annotations

from enum import StrEnum
from typing import Any

from sqlalchemy import Enum as SAEnum
from sqlalchemy.orm import mapped_column


def enum_column(enum_cls: type[StrEnum], default: StrEnum | None = None, nullable: bool = False, **kwargs: Any):
    """Store a StrEnum as VARCHAR + CHECK constraint (works on SQLite and PostgreSQL).

    Values (not member names) are stored, e.g. 'admin', 'published'.
    """
    return mapped_column(
        SAEnum(
            enum_cls,
            native_enum=False,
            create_constraint=True,
            validate_strings=True,
            length=20,
            values_callable=lambda cls: [member.value for member in cls],
            name=f"{enum_cls.__name__.lower()}_enum",
        ),
        default=default,
        nullable=nullable,
        **kwargs,
    )
