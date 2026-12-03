"""ORM models. Importing this package registers every table on Base.metadata.

Models are added in phase 3 (database).
"""

from database.base import Base

__all__ = ["Base"]
