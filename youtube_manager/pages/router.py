"""Route table: maps URLs to page components, layouts and guards."""

from __future__ import annotations

import flet as ft

from config.settings import get_settings
from pages._pending import pending_page
from pages.design_preview import DesignPreviewPage
from pages.home import HomePage
from pages.not_found import NotFoundPage
from ui.layouts.admin_shell import AdminShell
from ui.layouts.public_shell import PublicShell
from ui.navigation.guards import require_user

I = ft.Icons

# --- Public / user pages (replaced phase by phase) ------------------------------
VideosPage = pending_page("videos.title", "videos.subtitle", "videos.empty", "videos.empty_hint", I.SMART_DISPLAY_OUTLINED)
VideoDetailPage = pending_page("videos.title", None, "videos.not_found", None, I.SMART_DISPLAY_OUTLINED)
NewsPage = pending_page("news.title", "news.subtitle", "news.empty", "news.empty_hint", I.NEWSPAPER_OUTLINED)
NewsDetailPage = pending_page("news.title", None, "news.not_found", None, I.NEWSPAPER_OUTLINED)
AboutPage = pending_page("about.title", None, "about.mission", None, I.INFO_OUTLINE)
ContactPage = pending_page("contact.title", "contact.subtitle", "contact.title", None, I.MAIL_OUTLINE)
LoginPage = pending_page("auth.login_title", "auth.login_subtitle", "auth.google_unavailable", None, I.LOGIN)
RegisterPage = pending_page("auth.register_title", "auth.register_subtitle", "auth.register_title", None, I.PERSON_ADD_ALT)
SharedListPage = pending_page("lists.share_title", None, "lists.not_available", None, I.PLAYLIST_PLAY)
ProfilePage = pending_page("profile.title", None, "profile.title", None, I.PERSON_OUTLINE)
SettingsPage = pending_page("nav.settings", None, "profile.change_password", None, I.SETTINGS_OUTLINED)
FavoritesPage = pending_page("favorites.title", None, "favorites.empty", "favorites.empty_hint", I.FAVORITE_BORDER)
ListsPage = pending_page("lists.title", None, "lists.empty", "lists.empty_hint", I.PLAYLIST_PLAY)
ListDetailPage = pending_page("lists.title", None, "lists.list_empty", "lists.list_empty_hint", I.PLAYLIST_PLAY)
MessagesPage = pending_page("messages.title", None, "messages.empty", "messages.empty_hint", I.CHAT_BUBBLE_OUTLINE)

# --- Admin pages (AdminShell enforces the admin role for all of them) -----------
AdminDashboardPage = pending_page("admin.dashboard.title", None, "admin.dashboard.no_activity", None, I.DASHBOARD_OUTLINED, admin=True)
AdminVideosPage = pending_page("admin.videos.title", None, "videos.empty", None, I.VIDEO_LIBRARY_OUTLINED, admin=True)
AdminNewsPage = pending_page("admin.news.title", None, "news.empty", None, I.ARTICLE_OUTLINED, admin=True)
AdminCategoriesPage = pending_page("admin.categories.title", None, "admin.categories.title", None, I.LABEL_OUTLINE, admin=True)
AdminUsersPage = pending_page("admin.users.title", None, "admin.users.title", None, I.GROUP_OUTLINED, admin=True)
AdminMessagesPage = pending_page("admin.messages.title", None, "messages.empty", None, I.CHAT_BUBBLE_OUTLINE, admin=True)
AdminContactsPage = pending_page("admin.contacts.title", None, "admin.contacts.empty", None, I.MAIL_OUTLINE, admin=True)
AdminYoutubePage = pending_page("admin.youtube.title", None, "admin.youtube.not_connected", None, I.SYNC, admin=True)


def build_routes() -> list[ft.Route]:
    public_children = [
        ft.Route(index=True, component=HomePage),
        ft.Route(path="video", component=VideosPage),
        ft.Route(path="video/:video_id", component=VideoDetailPage),
        ft.Route(path="vesti", component=NewsPage),
        ft.Route(path="vesti/:slug", component=NewsDetailPage),
        ft.Route(path="o-nama", component=AboutPage),
        ft.Route(path="kontakt", component=ContactPage),
        ft.Route(path="prijava", component=LoginPage),
        ft.Route(path="registracija", component=RegisterPage),
        ft.Route(path="deljeno/:share_id", component=SharedListPage),
        ft.Route(path="profil", component=require_user(ProfilePage)),
        ft.Route(path="profil/podesavanja", component=require_user(SettingsPage)),
        ft.Route(path="omiljeni", component=require_user(FavoritesPage)),
        ft.Route(path="liste", component=require_user(ListsPage)),
        ft.Route(path="liste/:list_id", component=require_user(ListDetailPage)),
        ft.Route(path="poruke", component=require_user(MessagesPage)),
        ft.Route(path="poruke/:conversation_id", component=require_user(MessagesPage)),
    ]
    if get_settings().debug:
        public_children.append(ft.Route(path="dizajn", component=DesignPreviewPage))

    admin_children = [
        ft.Route(index=True, component=AdminDashboardPage),
        ft.Route(path="video", component=AdminVideosPage),
        ft.Route(path="vesti", component=AdminNewsPage),
        ft.Route(path="kategorije", component=AdminCategoriesPage),
        ft.Route(path="korisnici", component=AdminUsersPage),
        ft.Route(path="poruke", component=AdminMessagesPage),
        ft.Route(path="poruke/:conversation_id", component=AdminMessagesPage),
        ft.Route(path="kontakt", component=AdminContactsPage),
        ft.Route(path="youtube", component=AdminYoutubePage),
    ]
    return [
        ft.Route(path="admin", component=AdminShell, children=admin_children),
        ft.Route(component=PublicShell, children=public_children),
    ]


@ft.component
def NotFoundRoute() -> ft.Control:
    """404 rendered inside the public layout."""
    from state.context import use_app
    from ui.layouts.public_shell import public_frame

    return public_frame(use_app(), ft.context.page.route or "/", NotFoundPage())


ROUTES = build_routes()
