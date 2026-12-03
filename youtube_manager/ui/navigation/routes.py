"""Route paths. URLs are user-visible, so they use Serbian slugs."""

from __future__ import annotations

from urllib.parse import quote


class R:
    HOME = "/"
    VIDEOS = "/video"
    NEWS = "/vesti"
    ABOUT = "/o-nama"
    CONTACT = "/kontakt"
    LOGIN = "/prijava"
    REGISTER = "/registracija"
    PROFILE = "/profil"
    SETTINGS = "/profil/podesavanja"
    FAVORITES = "/omiljeni"
    LISTS = "/liste"
    MESSAGES = "/poruke"

    ADMIN = "/admin"
    ADMIN_VIDEOS = "/admin/video"
    ADMIN_NEWS = "/admin/vesti"
    ADMIN_CATEGORIES = "/admin/kategorije"
    ADMIN_USERS = "/admin/korisnici"
    ADMIN_MESSAGES = "/admin/poruke"
    ADMIN_CONTACTS = "/admin/kontakt"
    ADMIN_YOUTUBE = "/admin/youtube"

    @staticmethod
    def video(video_id: int | str) -> str:
        return f"/video/{video_id}"

    @staticmethod
    def news_item(slug: str) -> str:
        return f"/vesti/{slug}"

    @staticmethod
    def list_detail(list_id: int | str) -> str:
        return f"/liste/{list_id}"

    @staticmethod
    def shared_list(share_id: str) -> str:
        return f"/deljeno/{share_id}"

    @staticmethod
    def conversation(conversation_id: int | str) -> str:
        return f"/poruke/{conversation_id}"

    @staticmethod
    def admin_conversation(conversation_id: int | str) -> str:
        return f"/admin/poruke/{conversation_id}"

    @staticmethod
    def login_next(next_route: str) -> str:
        return f"{R.LOGIN}?next={quote(next_route, safe='')}"


def safe_next(value: str | None) -> str:
    """Only allow in-app relative redirects after login (no open redirects)."""
    if not value or not value.startswith("/") or value.startswith("//"):
        return R.HOME
    return value
