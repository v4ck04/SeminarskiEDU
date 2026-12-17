from __future__ import annotations

from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.orm import joinedload

from models import ActivityLog
from repositories.base import Repository


class ActivityRepository(Repository[ActivityLog]):
    model = ActivityLog

    def log(self, action: str, user_id: int | None = None, entity_type: str | None = None,
            entity_id: int | None = None, summary: str | None = None) -> ActivityLog:
        return self.add(ActivityLog(action=action, user_id=user_id, entity_type=entity_type, entity_id=entity_id,
                                    summary=(summary or "")[:255] or None))

    def recent(self, limit: int = 10) -> Sequence[ActivityLog]:
        stmt = select(ActivityLog).options(joinedload(ActivityLog.user)).order_by(ActivityLog.created_at.desc(), ActivityLog.id.desc()).limit(limit)
        return self.session.scalars(stmt).all()
