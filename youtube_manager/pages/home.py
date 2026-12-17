"""Home page: brand hero with the featured (or newest) video, latest and popular videos, latest news."""

from __future__ import annotations

import flet as ft

from i18n import format_duration, t
from services.dto import ChannelInfo, VideoCard
from state.context import AppContext, use_app
from state.hooks import use_async
from ui.components import (
    content_width,
    display,
    empty_state,
    error_state,
    eyebrow,
    loading_state,
    muted,
    primary_button,
    secondary_button,
    section_header,
    thumbnail,
)
from pages.news import news_grid
from ui.components.video import video_grid, video_meta
from ui.navigation.routes import R
from ui.theme import Radius, Space

HERO_GRADIENT_OPACITY = 0.22


def _hero_frame(content: ft.Control) -> ft.Container:
    return ft.Container(
        padding=ft.Padding.symmetric(horizontal=Space.LG, vertical=Space.XL),
        border_radius=Radius.LG,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        gradient=ft.RadialGradient(
            center=ft.Alignment(-0.9, -1.0),
            radius=1.6,
            colors=[ft.Colors.with_opacity(HERO_GRADIENT_OPACITY, ft.Colors.PRIMARY), ft.Colors.with_opacity(0.0, ft.Colors.PRIMARY)],
        ),
        content=content,
    )


def hero(app: AppContext, video: VideoCard | None, channel: ChannelInfo | None) -> ft.Container:
    phone = app.state.is_phone
    buttons: list[ft.Control] = []
    if video is not None:
        buttons.append(primary_button(t("action.watch"), lambda _: app.navigate(R.video(video.youtube_id)), icon=ft.Icons.PLAY_ARROW_ROUNDED))
        buttons.append(secondary_button(t("nav.videos"), lambda _: app.navigate(R.VIDEOS)))
    else:
        buttons.append(primary_button(t("nav.videos"), lambda _: app.navigate(R.VIDEOS), icon=ft.Icons.PLAY_ARROW_ROUNDED))
        buttons.append(secondary_button(t("nav.news"), lambda _: app.navigate(R.NEWS)))
    if channel and channel.url:
        buttons.append(
            ft.TextButton(
                content=ft.Row([ft.Icon(ft.Icons.SUBSCRIPTIONS_OUTLINED, size=18), ft.Text(t("home.subscribe"))], spacing=6, tight=True),
                on_click=lambda _: app.page.run_task(app.open_url, channel.url),
            )
        )

    if video is None:
        text = ft.Column(
            [eyebrow(t("app.name")), display(t("app.tagline"), size=30 if phone else 42), ft.Row(buttons, wrap=True, spacing=Space.SM)],
            spacing=Space.MD,
            tight=True,
        )
        side: ft.Control = ft.Image(src="images/logo.png", width=140 if phone else 220, height=140 if phone else 220)
        return _hero_frame(
            ft.ResponsiveRow(
                vertical_alignment=ft.CrossAxisAlignment.CENTER,
                run_spacing=Space.LG,
                controls=[
                    ft.Container(text, col={"xs": 12, "md": 8}),
                    ft.Container(side, col={"xs": 12, "md": 4}, alignment=ft.Alignment.CENTER),
                ],
            )
        )

    text = ft.Column(
        [
            eyebrow(t("common.featured") if video.is_featured else t("home.hero_eyebrow")),
            display(video.title, size=26 if phone else 34, max_lines=3, overflow=ft.TextOverflow.ELLIPSIS),
            muted(video_meta(video), size=14),
            ft.Row(buttons, wrap=True, spacing=Space.SM),
        ],
        spacing=Space.MD,
        tight=True,
    )
    picture = ft.Container(
        content=thumbnail(video.thumbnail_url, duration=format_duration(video.duration_seconds) or None),
        on_click=lambda _: app.navigate(R.video(video.youtube_id)),
        border_radius=Radius.MD,
        tooltip=video.title,
    )
    return _hero_frame(
        ft.ResponsiveRow(
            vertical_alignment=ft.CrossAxisAlignment.CENTER,
            spacing=Space.XL,
            run_spacing=Space.LG,
            controls=[ft.Container(picture, col={"xs": 12, "md": 7}), ft.Container(text, col={"xs": 12, "md": 5})],
        )
    )


@ft.component
def HomePage() -> ft.Control:
    app = use_app()
    home = use_async(app, app.services.videos.home, deps=[])
    channel = use_async(app, app.services.youtube.channel_info, deps=[])
    news = use_async(app, app.services.news.latest, 3, deps=[])
    open_video = lambda vid: app.navigate(R.video(vid))  # noqa: E731

    sections: list[ft.Control]
    data = home.data
    if home.error is not None:
        sections = [hero(app, None, channel.data), error_state(on_retry=lambda _: home.reload())]
    elif data is None:
        sections = [loading_state()]
    else:
        sections = [hero(app, data.hero, channel.data)]
        sections.append(section_header(t("home.latest_videos"), t("action.view_all"), lambda _: app.navigate(R.VIDEOS)))
        if data.latest:
            sections.append(video_grid(data.latest, open_video))
        elif data.hero is None:
            sections.append(empty_state(t("videos.empty"), t("videos.empty_hint"), icon=ft.Icons.SMART_DISPLAY_OUTLINED))
        else:
            sections.pop()  # only the hero video exists so far
        if data.popular:
            sections.append(section_header(t("home.popular_videos"), t("action.view_all"), lambda _: app.navigate(R.videos(sort="popular"))))
            sections.append(video_grid(data.popular, open_video))

    sections.append(section_header(t("home.latest_news"), t("action.view_all"), lambda _: app.navigate(R.NEWS)))
    if news.data:
        sections.append(news_grid(app, news.data))
    elif news.data is not None:
        sections.append(empty_state(t("news.empty"), t("news.empty_hint"), icon=ft.Icons.NEWSPAPER_OUTLINED))
    return content_width(ft.Column(sections, spacing=Space.LG))
