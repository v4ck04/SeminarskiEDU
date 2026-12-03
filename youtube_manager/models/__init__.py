"""ORM models. Importing this package registers every table on Base.metadata."""

from database.base import Base
from models.conversation import Conversation, Message
from models.favorite import Favorite, FavoriteList, FavoriteListItem
from models.misc import ActivityLog, ContactSubmission, YoutubeChannel
from models.news import News, NewsImage
from models.user import User, UserSession
from models.video import Category, Video

__all__ = [
    "ActivityLog",
    "Base",
    "Category",
    "ContactSubmission",
    "Conversation",
    "Favorite",
    "FavoriteList",
    "FavoriteListItem",
    "Message",
    "News",
    "NewsImage",
    "User",
    "UserSession",
    "Video",
    "YoutubeChannel",
]
