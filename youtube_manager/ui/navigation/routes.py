"""Route paths. URLs are user-visible, so they use Serbian slugs."""

from __future__ import annotations

from urllib.parse import quote, urlencode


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
    ADMIN_VIDEO_NEW = "/admin/video/novi"
    ADMIN_NEWS = "/admin/vesti"
    ADMIN_NEWS_NEW = "/admin/vesti/nova"
    ADMIN_CATEGORIES = "/admin/kategorije"
    ADMIN_USERS = "/admin/korisnici"
    ADMIN_MESSAGES = "/admin/poruke"
    ADMIN_CONTACTS = "/admin/kontakt"
    ADMIN_YOUTUBE = "/admin/youtube"

    @staticmethod
    def video(youtube_id: str) -> str:
        return f"/video/{youtube_id}"

    @staticmethod
    def videos(query: str = "", category: str = "", sort: str = "", page: int = 1) -> str:
        """Video list URL with its filters in the query string (shareable, back-button friendly)."""
        params = {"q": query.strip(), "kategorija": category, "sort": sort if sort and sort != "newest" else "",
                  "strana": str(page) if page > 1 else ""}
        encoded = urlencode({k: v for k, v in params.items() if v})
        return f"{R.VIDEOS}?{encoded}" if encoded else R.VIDEOS

    @staticmethod
    def news_item(slug: str) -> str:
        return f"/vesti/{slug}"

    @staticmethod
    def news_list(query: str = "", page: int = 1) -> str:
        params = {"q": query.strip(), "strana": str(page) if page > 1 else ""}
        encoded = urlencode({k: v for k, v in params.items() if v})
        return f"{R.NEWS}?{encoded}" if encoded else R.NEWS

    @staticmethod
    def admin_news_edit(news_id: int | str) -> str:
        return f"{R.ADMIN_NEWS}/{news_id}"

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
    def public_profile(user_id: int | str) -> str:
        return f"/korisnik/{user_id}"

    @staticmethod
    def admin_video_edit(video_id: int | str) -> str:
        return f"{R.ADMIN_VIDEOS}/{video_id}"

    @staticmethod
    def with_query(path: str, **params: object) -> str:
        """`path?k=v` keeping only non-empty values (filters in admin lists)."""
        clean = {k: str(v).strip() for k, v in params.items() if v is not None and str(v).strip()}
        if clean.get("strana") in ("0", "1"):
            clean.pop("strana")
        encoded = urlencode(clean)
        return f"{path}?{encoded}" if encoded else path

    @staticmethod
    def login_next(next_route: str) -> str:
        return f"{R.LOGIN}?next={quote(next_route, safe='')}"


def safe_next(value: str | None) -> str:
    """Only allow in-app relative redirects after login (no open redirects)."""
    if not value or not value.startswith("/") or value.startswith("//"):
        return R.HOME
    return value
