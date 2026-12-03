"""Public video catalogue: list with search/filter/sort/pagination, and the video page."""

from __future__ import annotations

import asyncio

import flet as ft

from core.enums import VideoSort
from core.exceptions import NotFoundError
from i18n import format_date, format_duration, t, tp
from services.dto import VideoDetail
from services.video_service import parse_sort
from state.context import AppContext, use_app
from state.hooks import use_async, use_query_params
from ui.components import (
    content_width,
    dropdown,
    empty_state,
    error_state,
    eyebrow,
    heading,
    loading_state,
    muted,
    page_header,
    paginator,
    primary_button,
    search_field,
    secondary_button,
    thumbnail,
    title,
)
from ui.components.video import video_grid, views_label
from ui.navigation.routes import R
from ui.theme import Radius, Space

ALL = "sve"
SEARCH_DEBOUNCE_SECONDS = 0.45
DESCRIPTION_PREVIEW = 320


def _page_number(value: str | None) -> int:
    try:
        return max(1, int(value or 1))
    except ValueError:
        return 1


# --- list ---------------------------------------------------------------------------
@ft.component
def VideosPage() -> ft.Control:
    app = use_app()
    params = use_query_params()
    query = params.get("q", "")
    category = params.get("kategorija", "")
    sort = parse_sort(params.get("sort"))
    page_number = _page_number(params.get("strana"))

    draft, set_draft = ft.use_state(query)
    typed = ft.use_ref(query)
    ft.use_effect(lambda: set_draft(query), [query])  # back/forward navigation

    result = use_async(app, app.services.videos.list_published, query, category, sort, page_number,
                       deps=[query, category, sort, page_number])
    categories = use_async(app, app.services.videos.categories, deps=[])

    def go(q: str = query, cat: str = category, srt: str = sort.value, page: int = 1) -> None:
        app.navigate(R.videos(q, cat, srt, page))

    def on_type(e: ft.Event) -> None:
        value = e.control.value or ""
        typed.current = value
        set_draft(value)

        async def apply_when_idle() -> None:
            await asyncio.sleep(SEARCH_DEBOUNCE_SECONDS)
            if typed.current == value and value.strip() != query:
                go(q=value)

        app.page.run_task(apply_when_idle)

    search = search_field(
        draft,
        on_type,
        t("search.placeholder_videos"),
        on_submit=lambda e: go(q=e.control.value or ""),
        suffix=ft.IconButton(ft.Icons.CLOSE, icon_size=18, tooltip=t("action.clear_filters"), on_click=lambda _: go(q=""))
        if draft
        else None,
    )
    category_options = [(ALL, t("videos.all_categories"))] + [(c.slug, c.name) for c in (categories.data or [])]
    category_dd = dropdown(t("filter.category"), category or ALL, category_options,
                           lambda e: go(cat="" if e.control.value == ALL else e.control.value), dense=True,
                           expand=True)
    sort_dd = dropdown(t("sort.label"), sort.value, [(s.value, t(f"sort.{s.value}")) for s in VideoSort],
                       lambda e: go(srt=e.control.value), dense=True, expand=True)
    filters = ft.ResponsiveRow(
        [
            ft.Container(search, col={"xs": 12, "md": 6}),
            ft.Container(category_dd, col={"xs": 12, "sm": 6, "md": 3}),
            ft.Container(sort_dd, col={"xs": 12, "sm": 6, "md": 3}),
        ],
        spacing=Space.SM,
        run_spacing=Space.SM,
        vertical_alignment=ft.CrossAxisAlignment.CENTER,
    )

    filtered = bool(query or category)
    page_data = result.data
    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif page_data is None:
        body = loading_state()
    elif page_data.total == 0:
        body = (
            empty_state(
                t("search.no_results", query=query) if query else t("videos.empty"),
                t("search.no_results_hint") if query else None,
                icon=ft.Icons.SEARCH_OFF,
                action_label=t("action.clear_filters"),
                on_action=lambda _: app.navigate(R.VIDEOS),
            )
            if filtered
            else empty_state(t("videos.empty"), t("videos.empty_hint"), icon=ft.Icons.SMART_DISPLAY_OUTLINED)
        )
    else:
        body = ft.Column(
            [
                ft.Row(
                    [
                        muted(tp("videos.results", page_data.total), size=13.5, expand=True),
                        *([ft.ProgressRing(width=16, height=16, stroke_width=2)] if result.loading else []),
                        muted(t("pagination.showing", start=page_data.start, end=page_data.end, total=page_data.total), size=13)
                        if page_data.pages > 1
                        else ft.Container(),
                    ],
                ),
                ft.Container(video_grid(page_data.items, lambda vid: app.navigate(R.video(vid))),
                             opacity=0.55 if result.loading else 1, animate_opacity=150),
                paginator(page_data.page, page_data.pages, lambda p: go(page=p)),
            ],
            spacing=Space.LG,
        )

    return content_width(
        ft.Column([page_header(t("videos.title"), t("videos.subtitle")), filters, body], spacing=Space.LG)
    )


# --- detail ---------------------------------------------------------------------------
def player(app: AppContext, video: VideoDetail) -> ft.Control:
    """Embedded YouTube player, or a thumbnail that opens YouTube where embedding is unsupported."""
    if app.supports_embedded_player:
        import flet_webview as fwv

        return ft.Container(
            aspect_ratio=16 / 9,
            border_radius=Radius.MD,
            clip_behavior=ft.ClipBehavior.ANTI_ALIAS,
            bgcolor="#000000",
            content=fwv.WebView(url=video.embed_url, bgcolor="#000000", expand=True),
        )
    return ft.Column(
        [
            ft.Container(
                content=thumbnail(video.card.thumbnail_url, duration=format_duration(video.card.duration_seconds) or None),
                on_click=lambda _: app.page.run_task(app.open_url, video.youtube_url),
                tooltip=t("videos.open_youtube"),
                border_radius=Radius.MD,
            ),
            muted(t("videos.player_unavailable"), size=13),
        ],
        spacing=Space.XS,
        tight=True,
    )


def share_dialog(app: AppContext, link: str) -> ft.AlertDialog:
    async def copy(_) -> None:  # noqa: ANN001
        app.close_dialog()
        await app.copy(link)

    return ft.AlertDialog(
        modal=False,
        title=ft.Text(t("videos.share_title")),
        content=ft.Container(
            width=460,
            content=ft.Column(
                [
                    muted(t("videos.share_text"), size=14),
                    ft.TextField(value=link, read_only=True, dense=True, border_radius=Radius.SM, text_size=13.5),
                ],
                tight=True,
                spacing=Space.SM,
            ),
        ),
        actions=[
            ft.TextButton(content=t("action.close"), on_click=lambda _: app.close_dialog()),
            primary_button(t("action.copy_link"), copy, icon=ft.Icons.LINK),
        ],
    )


def description_block(text: str | None, expanded: bool, on_toggle) -> ft.Control:  # noqa: ANN001
    if not text:
        return muted(t("videos.no_description"), size=14)
    long = len(text) > DESCRIPTION_PREVIEW
    shown = text if expanded or not long else text[:DESCRIPTION_PREVIEW].rstrip() + "…"
    controls: list[ft.Control] = [ft.Text(shown, size=14.5, selectable=True)]
    if long:
        controls.append(
            ft.TextButton(content=t("videos.show_less") if expanded else t("videos.show_more"), on_click=lambda _: on_toggle())
        )
    return ft.Column(controls, spacing=Space.XS, tight=True, horizontal_alignment=ft.CrossAxisAlignment.START)


@ft.component
def VideoDetailPage() -> ft.Control:
    app = use_app()
    youtube_id = ft.use_route_params().get("video_id", "")
    expanded, set_expanded = ft.use_state(False)
    detail = use_async(app, app.services.videos.get_published, youtube_id, deps=[youtube_id])
    related = use_async(app, app.services.videos.related, youtube_id, deps=[youtube_id])

    if isinstance(detail.error, NotFoundError):
        return content_width(
            empty_state(t("videos.not_found"), t("videos.not_found_hint"), icon=ft.Icons.VIDEOCAM_OFF_OUTLINED,
                        action_label=t("videos.back"), on_action=lambda _: app.navigate(R.VIDEOS))
        )
    if detail.error is not None:
        return content_width(error_state(on_retry=lambda _: detail.reload()))
    video: VideoDetail | None = detail.data
    if video is None or video.card.youtube_id != youtube_id:
        return content_width(loading_state())

    card = video.card
    meta_parts = [views_label(card.view_count)]
    if card.published_at:
        meta_parts.append(t("videos.published_on", date=format_date(card.published_at)))
    if video.like_count:
        meta_parts.append(tp("videos.likes", video.like_count))

    header: list[ft.Control] = []
    if card.category_name and video.category_slug:
        header.append(
            ft.Container(
                content=eyebrow(card.category_name),
                on_click=lambda _: app.navigate(R.videos(category=video.category_slug or "")),
                tooltip=t("filter.category"),
            )
        )
    header += [
        heading(card.title, 2, selectable=True),
        muted(" · ".join(meta_parts), size=13.5),
    ]
    actions = ft.Row(
        [
            primary_button(t("videos.open_youtube"), lambda _: app.page.run_task(app.open_url, video.youtube_url),
                           icon=ft.Icons.OPEN_IN_NEW),
            secondary_button(t("action.share"), lambda _: app.show_dialog(share_dialog(app, app.absolute_url(R.video(card.youtube_id)))),
                             icon=ft.Icons.SHARE_OUTLINED),
        ],
        wrap=True,
        spacing=Space.SM,
    )
    description = ft.Container(
        padding=Space.MD,
        border_radius=Radius.MD,
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        content=ft.Column(
            [title(t("videos.description"), size=15), description_block(video.description, expanded, lambda: set_expanded(not expanded))],
            spacing=Space.XS,
            tight=True,
        ),
    )
    main = ft.Column([player(app, video), *header, actions, description], spacing=Space.MD, tight=True)

    related_items = related.data or []
    side: list[ft.Control] = [title(t("videos.related"))]
    if related_items:
        side.append(video_grid(related_items, lambda vid: app.navigate(R.video(vid)), cols={"xs": 12, "sm": 6, "lg": 12}))
    elif related.loading:
        side.append(loading_state())
    else:
        side.append(muted(t("videos.empty_hint"), size=13.5))

    return content_width(
        ft.Column(
            [
                ft.TextButton(content=ft.Row([ft.Icon(ft.Icons.ARROW_BACK, size=18), ft.Text(t("videos.back"))], spacing=6, tight=True),
                              on_click=lambda _: app.navigate(R.VIDEOS)),
                ft.ResponsiveRow(
                    [
                        ft.Container(main, col={"xs": 12, "lg": 8}),
                        ft.Container(ft.Column(side, spacing=Space.MD, tight=True), col={"xs": 12, "lg": 4}),
                    ],
                    spacing=Space.XL,
                    run_spacing=Space.XL,
                ),
            ],
            spacing=Space.SM,
        ),
        padding_v=Space.LG,
    )


__all__ = ["VideoDetailPage", "VideosPage"]
