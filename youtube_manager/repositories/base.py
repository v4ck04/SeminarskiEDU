"""Generic repository: data access only, no business rules or permissions."""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from math import ceil
from typing import Generic, TypeVar

from sqlalchemy import ColumnElement, Select, func, select
from sqlalchemy.orm import Session

from database.base import Base
from utils.helpers import fold_for_search

ModelT = TypeVar("ModelT", bound=Base)
MAX_SEARCH_WORDS = 8


def _escape_like(term: str) -> str:
    return term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def match_all_words(stmt: Select, search_column: ColumnElement, search: str) -> Select:
    """Require every word of `search` in a folded search column (case/diacritic insensitive, wildcards escaped)."""
    for word in fold_for_search(search).split()[:MAX_SEARCH_WORDS]:
        stmt = stmt.where(search_column.like(f"%{_escape_like(word)}%", escape="\\"))
    return stmt
T = TypeVar("T")


@dataclass(frozen=True)
class Page(Generic[T]):
    items: list[T]
    total: int
    page: int
    page_size: int

    @property
    def pages(self) -> int:
        return max(1, ceil(self.total / self.page_size)) if self.page_size else 1

    @property
    def start(self) -> int:
        return 0 if self.total == 0 else (self.page - 1) * self.page_size + 1

    @property
    def end(self) -> int:
        return min(self.total, self.page * self.page_size)


class Repository(Generic[ModelT]):
    model: type[ModelT]

    def __init__(self, session: Session) -> None:
        self.session = session

    def get(self, entity_id: int) -> ModelT | None:
        return self.session.get(self.model, entity_id)

    def add(self, entity: ModelT) -> ModelT:
        self.session.add(entity)
        self.session.flush()
        return entity

    def delete(self, entity: ModelT) -> None:
        self.session.delete(entity)
        self.session.flush()

    def count(self) -> int:
        return self.session.scalar(select(func.count()).select_from(self.model)) or 0

    def all(self) -> Sequence[ModelT]:
        return self.session.scalars(select(self.model)).all()

    def paginate(self, stmt: Select, page: int, page_size: int) -> Page[ModelT]:
        page = max(1, page)
        total = self.session.scalar(select(func.count()).select_from(stmt.order_by(None).subquery())) or 0
        pages = max(1, ceil(total / page_size)) if page_size else 1
        page = min(page, pages)
        items = list(self.session.scalars(stmt.limit(page_size).offset((page - 1) * page_size)).unique())
        return Page(items=items, total=total, page=page, page_size=page_size)
