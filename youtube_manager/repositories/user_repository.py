from __future__ import annotations

from datetime import datetime

from sqlalchemy import func, or_, select

from core.enums import Role
from models import User, UserSession
from repositories.base import Page, Repository


class UserRepository(Repository[User]):
    model = User

    def by_email(self, email: str) -> User | None:
        return self.session.scalar(select(User).where(func.lower(User.email) == email.strip().lower()))

    def by_google_sub(self, sub: str) -> User | None:
        return self.session.scalar(select(User).where(User.google_sub == sub))

    def count_active_admins(self) -> int:
        stmt = select(func.count()).select_from(User).where(User.role == Role.ADMIN, User.is_active.is_(True))
        return self.session.scalar(stmt) or 0

    def count_since(self, since: datetime) -> int:
        return self.session.scalar(select(func.count()).select_from(User).where(User.created_at >= since)) or 0

    def search(self, query: str = "", page: int = 1, page_size: int = 20, role: Role | None = None) -> Page[User]:
        stmt = select(User).order_by(User.created_at.desc())
        if query:
            like = f"%{query.strip().lower()}%"
            stmt = stmt.where(or_(func.lower(User.full_name).like(like), func.lower(User.email).like(like)))
        if role:
            stmt = stmt.where(User.role == role)
        return self.paginate(stmt, page, page_size)


class SessionRepository(Repository[UserSession]):
    model = UserSession

    def by_token_hash(self, token_hash: str) -> UserSession | None:
        return self.session.scalar(select(UserSession).where(UserSession.token_hash == token_hash))

    def revoke_all_for_user(self, user_id: int, when: datetime) -> int:
        sessions = self.session.scalars(
            select(UserSession).where(UserSession.user_id == user_id, UserSession.revoked_at.is_(None))
        ).all()
        for s in sessions:
            s.revoked_at = when
        return len(sessions)
