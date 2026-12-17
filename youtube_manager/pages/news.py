"""Public news: list with search and pagination, article page with video and gallery."""

from __future__ import annotations

import asyncio

import flet as ft

from core.exceptions import NotFoundError
from i18n import format_date, t, tp
from services.dto import NewsCard, NewsDetail, NewsImageItem
from state.context import AppContext, use_app
from state.hooks import use_async, use_query_params
from ui.components import (
    NEWS_COLS,
    card_grid,
    content_width,
    display,
    empty_state,
    error_state,
    loading_state,
    muted,
    news_card,
    page_header,
    paginator,
    search_field,
    secondary_button,
    thumbnail,
    title,
)
from ui.components.markdown import markdown_view
from ui.components.share import share_dialog
from ui.navigation.routes import R
from ui.theme import Radius, Space

SEARCH_DEBOUNCE_SECONDS = 0.45


def news_meta(card: NewsCard) -> str:
    parts = []
    if card.published_at:
        parts.append(format_date(card.published_at))
    if card.author_name:
        parts.append(card.author_name)
    return " · ".join(parts)


def news_tile(app: AppContext, card: NewsCard) -> ft.Container:
    return news_card(
        title_text=card.title,
        image_url=card.cover_image,
        meta=news_meta(card),
        excerpt=card.excerpt,
        label=t("common.featured") if card.is_featured else None,
        on_click=lambda _: app.navigate(R.news_item(card.slug)),
    )


def news_grid(app: AppContext, cards: list[NewsCard]) -> ft.ResponsiveRow:
    return card_grid([news_tile(app, c) for c in cards], NEWS_COLS)


@ft.component
def NewsPage() -> ft.Control:
    app = use_app()
    params = use_query_params()
    query = params.get("q", "")
    try:
        page_number = max(1, int(params.get("strana", "1")))
    except ValueError:
        page_number = 1
    draft, set_draft = ft.use_state(query)
    typed = ft.use_ref(query)
    ft.use_effect(lambda: set_draft(query), [query])
    result = use_async(app, app.services.news.list_published, query, page_number, deps=[query, page_number])

    def on_type(e: ft.Event) -> None:
        value = e.control.value or ""
        typed.current = value
        set_draft(value)

        async def apply_when_idle() -> None:
            await asyncio.sleep(SEARCH_DEBOUNCE_SECONDS)
            if typed.current == value and value.strip() != query:
                app.navigate(R.news_list(value))

        app.page.run_task(apply_when_idle)

    search = search_field(
        draft, on_type, t("search.placeholder_news"), on_submit=lambda e: app.navigate(R.news_list(e.control.value or "")),
        suffix=ft.IconButton(ft.Icons.CLOSE, icon_size=18, tooltip=t("action.clear_filters"), on_click=lambda _: app.navigate(R.NEWS))
        if draft else None,
    )

    data = result.data
    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif data is None:
        body = loading_state()
    elif data.total == 0:
        body = (
            empty_state(t("search.no_results", query=query), t("search.no_results_hint"), icon=ft.Icons.SEARCH_OFF,
                        action_label=t("action.clear_filters"), on_action=lambda _: app.navigate(R.NEWS))
            if query
            else empty_state(t("news.empty"), t("news.empty_hint"), icon=ft.Icons.NEWSPAPER_OUTLINED)
        )
    else:
        body = ft.Column(
            [
                muted(tp("news.results", data.total), size=13.5),
                ft.Container(news_grid(app, data.items), opacity=0.55 if result.loading else 1, animate_opacity=150),
                paginator(data.page, data.pages, lambda p: app.navigate(R.news_list(query, p))),
            ],
            spacing=Space.LG,
        )
    return content_width(
        ft.Column(
            [page_header(t("news.title"), t("news.subtitle")), ft.Container(search, width=560), body],
            spacing=Space.LG,
        )
    )


# --- article ------------------------------------------------------------------------------
def gallery_viewer(app: AppContext, images: list[NewsImageItem], start: int) -> None:
    """Large image dialog with previous/next."""

    @ft.component
    def Viewer() -> ft.Control:
        index, set_index = ft.use_state(start)
        image = images[index]
        controls: list[ft.Control] = [
            ft.Container(
                content=ft.Image(src=image.path, fit=ft.BoxFit.CONTAIN, error_content=ft.Icon(ft.Icons.BROKEN_IMAGE_OUTLINED)),
                height=min(560, (app.page.height or 700) - 220),
                alignment=ft.Alignment.CENTER,
            ),
            ft.Row(
                [
                    ft.IconButton(ft.Icons.CHEVRON_LEFT, tooltip=t("pagination.previous"), disabled=index == 0,
                                  on_click=lambda _: set_index(index - 1)),
                    ft.Column(
                        [muted(t("news.image_of", index=index + 1, total=len(images)), size=12.5),
                         *([ft.Text(image.caption, size=14, text_align=ft.TextAlign.CENTER)] if image.caption else [])],
                        horizontal_alignment=ft.CrossAxisAlignment.CENTER, spacing=2, tight=True, expand=True,
                    ),
                    ft.IconButton(ft.Icons.CHEVRON_RIGHT, tooltip=t("pagination.next"), disabled=index == len(images) - 1,
                                  on_click=lambda _: set_index(index + 1)),
                ],
                vertical_alignment=ft.CrossAxisAlignment.CENTER,
            ),
        ]
        return ft.Container(width=860, content=ft.Column(controls, tight=True, spacing=Space.SM))

    app.show_dialog(
        lambda: ft.AlertDialog(
            content=Viewer(),
            content_padding=Space.MD,
            actions=[ft.TextButton(content=t("action.close"), on_click=lambda _: app.close_dialog())],
        )
    )


def gallery(app: AppContext, images: list[NewsImageItem]) -> ft.Control:
    tiles = []
    for index, image in enumerate(images):
        tiles.append(
            ft.Container(
                col={"xs": 6, "md": 4},
                on_click=lambda _, i=index: gallery_viewer(app, images, i),
                tooltip=image.caption or t("news.image_of", index=index + 1, total=len(images)),
                content=ft.Column(
                    [thumbnail(image.path, play_icon=False, radius=Radius.SM),
                     *([muted(image.caption, size=12.5, max_lines=2, overflow=ft.TextOverflow.ELLIPSIS)] if image.caption else [])],
                    spacing=4,
                    tight=True,
                ),
            )
        )
    return ft.Column([title(t("news.gallery")), ft.ResponsiveRow(tiles, spacing=Space.SM, run_spacing=Space.SM)],
                     spacing=Space.SM, tight=True)


def video_embed(app: AppContext, youtube_id: str) -> ft.Control:
    url = f"https://www.youtube-nocookie.com/embed/{youtube_id}?rel=0&modestbranding=1&hl=sr-Latn"
    if app.supports_embedded_player:
        import flet_webview as fwv

        player: ft.Control = ft.Container(aspect_ratio=16 / 9, border_radius=Radius.MD, clip_behavior=ft.ClipBehavior.ANTI_ALIAS,
                                          bgcolor="#000000", content=fwv.WebView(url=url, bgcolor="#000000", expand=True))
    else:
        player = secondary_button(t("videos.open_youtube"),
                                  lambda _: app.page.run_task(app.open_url, f"https://www.youtube.com/watch?v={youtube_id}"),
                                  icon=ft.Icons.OPEN_IN_NEW)
    return ft.Column([title(t("news.video")), player], spacing=Space.SM, tight=True)


@ft.component
def NewsDetailPage() -> ft.Control:
    app = use_app()
    slug = ft.use_route_params().get("slug", "")
    detail = use_async(app, app.services.news.get_published, slug, deps=[slug])
    more = use_async(app, app.services.news.latest, 4, deps=[slug])

    if isinstance(detail.error, NotFoundError):
        return content_width(empty_state(t("news.not_found"), t("news.not_found_hint"), icon=ft.Icons.NEWSPAPER_OUTLINED,
                                         action_label=t("news.back"), on_action=lambda _: app.navigate(R.NEWS)))
    if detail.error is not None:
        return content_width(error_state(on_retry=lambda _: detail.reload()))
    article: NewsDetail | None = detail.data
    if article is None or article.card.slug != slug:
        return content_width(loading_state())

    card = article.card
    phone = app.state.is_phone
    meta = []
    if card.published_at:
        meta.append(t("news.published_on", date=format_date(card.published_at)))
    if card.author_name:
        meta.append(t("news.by_author", author=card.author_name))

    controls: list[ft.Control] = [
        ft.TextButton(content=ft.Row([ft.Icon(ft.Icons.ARROW_BACK, size=18), ft.Text(t("news.back"))], spacing=6, tight=True),
                      on_click=lambda _: app.navigate(R.NEWS)),
        display(card.title, size=28 if phone else 38, selectable=True),
    ]
    if card.excerpt:
        controls.append(ft.Text(card.excerpt, size=18, color=ft.Colors.ON_SURFACE_VARIANT, selectable=True))
    controls.append(
        ft.Row(
            [muted(" · ".join(meta), size=13.5, expand=True),
             secondary_button(t("action.share"), lambda _: app.show_dialog(share_dialog(app, app.absolute_url(R.news_item(slug)),
                                                                                       "news.share_title", "news.share_text")),
                              icon=ft.Icons.SHARE_OUTLINED)],
            vertical_alignment=ft.CrossAxisAlignment.CENTER,
        )
    )
    if card.cover_image:
        controls.append(thumbnail(card.cover_image, play_icon=False, radius=Radius.LG))
    controls.append(markdown_view(app, article.body))
    if article.embed_youtube_id:
        controls.append(video_embed(app, article.embed_youtube_id))
    if article.images:
        controls.append(gallery(app, article.images))

    others = [c for c in (more.data or []) if c.slug != slug][:3]
    if others:
        controls += [ft.Container(height=Space.SM), title(t("home.latest_news")), news_grid(app, others)]

    return content_width(
        ft.Container(
            alignment=ft.Alignment.TOP_CENTER,
            content=ft.Container(width=860, content=ft.Column(controls, spacing=Space.MD)),
        ),
        padding_v=Space.LG,
    )
