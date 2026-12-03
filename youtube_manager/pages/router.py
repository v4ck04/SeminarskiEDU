"""Route table: maps URLs to page components, layouts and guards."""

from __future__ import annotations

import flet as ft

from config.settings import get_settings
from pages.design_preview import DesignPreviewPage
from pages.admin_news import AdminNewsEditPage, AdminNewsPage
from pages.admin_panel import AdminContactsPage, AdminDashboardPage, AdminUsersPage, AdminYoutubePage
from pages.admin_videos import AdminCategoriesPage, AdminVideoEditPage, AdminVideosPage
from pages.home import HomePage
from pages.info import AboutPage, ContactPage
from pages.library import FavoritesPage, ListDetailPage, ListsPage, PublicProfilePage, SharedListPage
from pages.messages import AdminMessagesPage, MessagesPage
from pages.auth import LoginPage, RegisterPage
from pages.news import NewsDetailPage, NewsPage
from pages.not_found import NotFoundPage
from pages.profile import ProfilePage, SettingsPage
from pages.videos import VideoDetailPage, VideosPage
from ui.layouts.admin_shell import AdminShell
from ui.layouts.public_shell import PublicShell
from ui.navigation.guards import require_user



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
        ft.Route(path="korisnik/:user_id", component=PublicProfilePage),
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
        ft.Route(path="video/novi", component=AdminVideoEditPage),
        ft.Route(path="video/:video_id", component=AdminVideoEditPage),
        ft.Route(path="vesti", component=AdminNewsPage),
        ft.Route(path="vesti/nova", component=AdminNewsEditPage),
        ft.Route(path="vesti/:news_id", component=AdminNewsEditPage),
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
