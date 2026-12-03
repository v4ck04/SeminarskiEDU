"""Fetch the channel's videos from YouTube into the local database.

Usage:  python -m scripts.sync_youtube
Needs YOUTUBE_API_KEY + YOUTUBE_CHANNEL_ID, or a channel connected by an
administrator (Google OAuth).
"""

from __future__ import annotations

import sys

from config.settings import get_settings
from core.exceptions import ExternalServiceError
from core.logger import configure_logging
from database.connection import init_engine
from i18n import t
from services.youtube_service import YouTubeService


def main() -> int:
    settings = get_settings()
    configure_logging(settings.debug)
    init_engine()
    try:
        result = YouTubeService(settings).sync()
    except ExternalServiceError as exc:
        print(f"Sync failed: {exc.message_key} ({t(exc.message_key)})", file=sys.stderr)
        return 1
    print(f"{result.channel_title}: {result.created} new, {result.updated} updated, {result.skipped} skipped")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
