"""video search text

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-03
"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("videos", schema=None) as batch_op:
        batch_op.add_column(sa.Column("search_text", sa.Text(), nullable=False, server_default=""))

    if op.get_context().as_sql:
        return  # offline SQL script: no rows to backfill
    # Backfill existing rows with the same folding the application uses.
    from utils.helpers import fold_for_search

    bind = op.get_bind()
    videos = sa.table("videos", sa.column("id", sa.Integer), sa.column("title", sa.String),
                      sa.column("description", sa.Text), sa.column("search_text", sa.Text))
    for row in bind.execute(sa.select(videos.c.id, videos.c.title, videos.c.description)).all():
        bind.execute(
            videos.update().where(videos.c.id == row.id).values(search_text=fold_for_search(f"{row.title} {row.description or ''}"))
        )


def downgrade() -> None:
    with op.batch_alter_table("videos", schema=None) as batch_op:
        batch_op.drop_column("search_text")
