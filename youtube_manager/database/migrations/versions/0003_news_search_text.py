"""news search text

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-03
"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("news", schema=None) as batch_op:
        batch_op.add_column(sa.Column("search_text", sa.Text(), nullable=False, server_default=""))

    if op.get_context().as_sql:
        return  # offline SQL script: no rows to backfill
    from utils.helpers import fold_for_search

    bind = op.get_bind()
    news = sa.table("news", sa.column("id", sa.Integer), sa.column("title", sa.String), sa.column("excerpt", sa.String),
                    sa.column("body", sa.Text), sa.column("search_text", sa.Text))
    for row in bind.execute(sa.select(news.c.id, news.c.title, news.c.excerpt, news.c.body)).all():
        text = fold_for_search(f"{row.title} {row.excerpt or ''} {row.body or ''}")
        bind.execute(news.update().where(news.c.id == row.id).values(search_text=text))


def downgrade() -> None:
    with op.batch_alter_table("news", schema=None) as batch_op:
        batch_op.drop_column("search_text")
