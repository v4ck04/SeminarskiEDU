"""Favorites, personal lists, shared lists and public profiles."""

from __future__ import annotations

from collections.abc import Callable

import flet as ft

from core.exceptions import NotFoundError, ValidationError
from i18n import format_date, t, tp
from pages.auth import field_error
from services.dto import ListDetail, ListSummary, VideoCard
from services.library_service import DESCRIPTION_MAX, NAME_MAX, NAME_MIN
from state.context import AppContext, use_app
from state.hooks import use_async, use_query_params
from ui.components import (
    avatar,
    card_grid,
    confirm_dialog,
    content_width,
    empty_state,
    error_state,
    favorite_toggle,
    ghost_button,
    icon_button,
    loading_state,
    muted,
    page_header,
    paginator,
    primary_button,
    secondary_button,
    status_chip,
    text_field,
    thumbnail,
    title,
)
from ui.components.video import video_meta, video_tile
from ui.navigation.routes import R
from ui.theme import Radius, Space

PRIVACY_ICONS = {"private": ft.Icons.LOCK_OUTLINE, "link": ft.Icons.LINK, "public": ft.Icons.PUBLIC}
PRIVACY_TONES = {"private": "neutral", "link": "warning", "public": "success"}


def privacy_chip(privacy: str) -> ft.Container:
    return status_chip(t(f"lists.privacy_short.{privacy}"), PRIVACY_TONES.get(privacy, "neutral"))


def list_card(summary: ListSummary, on_click: Callable) -> ft.Container:
    return ft.Container(
        on_click=on_click,
        ink=True,
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        border_radius=Radius.MD,
        clip_behavior=ft.ClipBehavior.ANTI_ALIAS,
        content=ft.Column(
            [
                thumbnail(summary.cover_url, play_icon=False, radius=0, badge=tp("lists.video_count", summary.video_count)),
                ft.Container(
                    padding=Space.MD,
                    content=ft.Column(
                        [
                            ft.Row([ft.Icon(PRIVACY_ICONS.get(summary.privacy, ft.Icons.LOCK_OUTLINE), size=16,
                                            color=ft.Colors.ON_SURFACE_VARIANT),
                                    ft.Text(summary.name, size=16, weight=ft.FontWeight.W_600, max_lines=1,
                                            overflow=ft.TextOverflow.ELLIPSIS, expand=True)], spacing=6),
                            muted(summary.description or t(f"lists.privacy.{summary.privacy}"), size=13, max_lines=2,
                                  overflow=ft.TextOverflow.ELLIPSIS),
                        ],
                        spacing=4,
                        tight=True,
                    ),
                ),
            ],
            spacing=0,
            tight=True,
        ),
    )


# --- favorites ----------------------------------------------------------------------------
@ft.component
def FavoritesPage() -> ft.Control:
    app = use_app()
    user = app.state.user
    params = use_query_params()
    try:
        page_number = max(1, int(params.get("strana", "1")))
    except ValueError:
        page_number = 1
    favorites_version = len(app.state.favorite_ids)
    result = use_async(app, app.services.library.favorites, user.id, page_number, deps=[user.id, page_number, favorites_version])

    data = result.data
    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif data is None:
        body = loading_state()
    elif data.total == 0:
        body = empty_state(t("favorites.empty"), t("favorites.empty_hint"), icon=ft.Icons.FAVORITE_BORDER,
                           action_label=t("favorites.browse"), on_action=lambda _: app.navigate(R.VIDEOS))
    else:
        tiles = [
            video_tile(card, lambda vid: app.navigate(R.video(vid)),
                       trailing=favorite_toggle(True, lambda _, c=card: app.page.run_task(app.toggle_favorite, c.id)))
            for card in data.items
        ]
        body = ft.Column(
            [muted(tp("videos.results", data.total), size=13.5), card_grid(tiles),
             paginator(data.page, data.pages, lambda p: app.navigate(R.with_query(R.FAVORITES, strana=p)))],
            spacing=Space.LG,
        )
    return content_width(ft.Column([page_header(t("favorites.title"), t("favorites.subtitle")), body], spacing=Space.LG))


# --- list dialogs -------------------------------------------------------------------------
def open_list_form(app: AppContext, existing: ListSummary | None, on_saved: Callable[[ListSummary], None]) -> None:
    """Create or edit a list (name, description, privacy)."""

    @ft.component
    def ListForm() -> ft.Control:
        name, set_name = ft.use_state(existing.name if existing else "")
        description, set_description = ft.use_state(existing.description or "" if existing else "")
        privacy, set_privacy = ft.use_state(existing.privacy if existing else "private")
        errors, set_errors = ft.use_state({})
        busy, set_busy = ft.use_state(False)
        user_id = app.state.user.id

        async def save(_=None) -> None:
            if busy:
                return
            set_busy(True)
            try:
                if existing is None:
                    saved = await app.run(app.services.library.create_list, user_id, name, description, privacy)
                else:
                    saved = await app.run(app.services.library.update_list, user_id, existing.id, name, description, privacy)
            except ValidationError as exc:
                set_errors(exc.field_errors)
                set_busy(False)
                return
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
                set_busy(False)
                return
            app.close_dialog()
            app.toast(t("lists.created") if existing is None else t("lists.updated"))
            on_saved(saved)

        return ft.Container(
            width=440,
            content=ft.Column(
                [
                    title(t("lists.new") if existing is None else t("lists.edit"), size=18),
                    text_field(t("lists.name"), name, lambda e: set_name(e.control.value or ""), max_length=NAME_MAX,
                               error=field_error(errors, "name", min=NAME_MIN, max=NAME_MAX), autofocus=True, on_submit=save),
                    text_field(t("lists.description"), description, lambda e: set_description(e.control.value or ""),
                               multiline=True, min_lines=2, max_length=DESCRIPTION_MAX,
                               error=field_error(errors, "description", max=DESCRIPTION_MAX)),
                    muted(t("lists.privacy"), size=13),
                    ft.RadioGroup(
                        value=privacy,
                        on_change=lambda e: set_privacy(e.control.value or "private"),
                        content=ft.Column([ft.Radio(value=p, label=t(f"lists.privacy.{p}")) for p in ("private", "link", "public")],
                                          spacing=0, tight=True),
                    ),
                    ft.Row(
                        [ghost_button(t("action.cancel"), lambda _: app.close_dialog()),
                         primary_button(t("action.save") if existing else t("lists.create"), save, disabled=busy)],
                        alignment=ft.MainAxisAlignment.END,
                    ),
                ],
                spacing=Space.SM,
                tight=True,
                horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
            ),
        )

    app.show_dialog(lambda: ft.AlertDialog(content=ft.Container(content=ListForm()), content_padding=Space.LG))


def open_share_list(app: AppContext, summary: ListSummary, on_changed: Callable[[ListSummary], None]) -> None:
    link = app.absolute_url(R.shared_list(summary.share_id))

    async def reset(_=None) -> None:
        try:
            updated = await app.run(app.services.library.reset_share_link, app.state.user.id, summary.id)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
            return
        app.close_dialog()
        app.toast(t("lists.reset_done"))
        on_changed(updated)

    async def copy(_=None) -> None:
        app.close_dialog()
        await app.copy(link)

    if summary.privacy == "private":
        content: list[ft.Control] = [muted(t("lists.share_private_hint"), size=14)]
        actions = [ghost_button(t("action.close"), lambda _: app.close_dialog())]
    else:
        content = [
            muted(t(f"lists.privacy.{summary.privacy}"), size=13),
            ft.TextField(value=link, read_only=True, dense=True, border_radius=Radius.SM),
            muted(t("lists.reset_hint"), size=12.5),
        ]
        actions = [
            ghost_button(t("lists.reset_link"), reset, icon=ft.Icons.REFRESH),
            primary_button(t("action.copy_link"), copy, icon=ft.Icons.CONTENT_COPY),
        ]
    app.show_dialog(
        ft.AlertDialog(
            title=ft.Text(t("lists.share_title")),
            content=ft.Container(width=460, content=ft.Column(content, spacing=Space.SM, tight=True)),
            actions=actions,
            actions_alignment=ft.MainAxisAlignment.END,
        )
    )


def open_add_to_list(app: AppContext, video_id: int) -> None:
    """Dialog: tick the lists that should contain the video, or create a new one."""
    user = app.state.user
    if user is None:
        app.navigate(R.login_next(app.page.route or R.HOME))
        return

    @ft.component
    def Chooser() -> ft.Control:
        choices = use_async(app, app.services.library.lists_for_video, user.id, video_id, deps=[])
        new_name, set_new_name = ft.use_state("")
        error, set_error = ft.use_state(None)

        async def toggle(list_id: int, name: str, contains: bool) -> None:
            try:
                if contains:
                    await app.run(app.services.library.remove_from_list, user.id, list_id, video_id)
                    app.toast(t("lists.removed"))
                else:
                    await app.run(app.services.library.add_to_list, user.id, list_id, video_id)
                    app.toast(t("lists.added", name=name))
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
            choices.reload()

        async def create(_=None) -> None:
            try:
                created = await app.run(app.services.library.create_list, user.id, new_name, None, "private")
                await app.run(app.services.library.add_to_list, user.id, created.id, video_id)
            except ValidationError as exc:
                set_error(field_error(exc.field_errors, "name", min=NAME_MIN, max=NAME_MAX))
                return
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
                return
            set_new_name("")
            set_error(None)
            app.toast(t("lists.added", name=created.name))
            choices.reload()

        rows: list[ft.Control] = []
        if choices.data is None and choices.error is None:
            rows.append(loading_state())
        elif choices.data:
            rows += [
                ft.Checkbox(label=c.name, value=c.contains,
                            on_change=lambda _, c=c: app.page.run_task(toggle, c.id, c.name, c.contains))
                for c in choices.data
            ]
        else:
            rows.append(muted(t("lists.empty_hint"), size=13.5))
        return ft.Container(
            width=420,
            content=ft.Column(
                [
                    title(t("lists.add_to"), size=18),
                    ft.Column(rows, spacing=0, tight=True, scroll=ft.ScrollMode.AUTO, height=min(260, 48 * max(1, len(rows)))),
                    ft.Row(
                        [
                            ft.Container(text_field(t("lists.new_name"), new_name, lambda e: set_new_name(e.control.value or ""),
                                                    error=error, max_length=NAME_MAX, dense=True, on_submit=create), expand=True),
                            icon_button(ft.Icons.ADD, t("lists.create"), create),
                        ],
                        vertical_alignment=ft.CrossAxisAlignment.START,
                    ),
                ],
                spacing=Space.SM,
                tight=True,
            ),
        )

    app.show_dialog(
        lambda: ft.AlertDialog(
            content=Chooser(),
            content_padding=Space.LG,
            actions=[primary_button(t("action.done"), lambda _: app.close_dialog())],
        )
    )


# --- lists -----------------------------------------------------------------------------------
@ft.component
def ListsPage() -> ft.Control:
    app = use_app()
    user = app.state.user
    result = use_async(app, app.services.library.lists, user.id, deps=[user.id])

    def new_list(_=None) -> None:
        open_list_form(app, None, lambda saved: app.navigate(R.list_detail(saved.id)))

    header = ft.Row(
        [ft.Container(page_header(t("lists.title"), t("lists.subtitle")), expand=True),
         primary_button(t("lists.new"), new_list, icon=ft.Icons.ADD)],
        vertical_alignment=ft.CrossAxisAlignment.END,
    )
    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif result.data is None:
        body = loading_state()
    elif not result.data:
        body = empty_state(t("lists.empty"), t("lists.empty_hint"), icon=ft.Icons.PLAYLIST_PLAY,
                           action_label=t("lists.new"), on_action=new_list)
    else:
        body = card_grid([list_card(s, lambda _, s=s: app.navigate(R.list_detail(s.id))) for s in result.data])
    return content_width(ft.Column([header, body], spacing=Space.LG))


def list_item_row(app: AppContext, card: VideoCard, index: int, count: int, editable: bool, on_move, on_remove) -> ft.Container:  # noqa: ANN001
    compact = app.state.is_compact
    main: list[ft.Control] = [
        ft.Container(muted(str(index + 1), size=13, text_align=ft.TextAlign.CENTER), width=22),
        ft.Container(thumbnail(card.thumbnail_url, play_icon=False, radius=Radius.SM), width=112 if compact else 132),
        ft.Column(
            [ft.Text(card.title, size=14.5, weight=ft.FontWeight.W_600, max_lines=2, overflow=ft.TextOverflow.ELLIPSIS),
             muted(video_meta(card), size=12.5)],
            spacing=4,
            tight=True,
            expand=True,
        ),
    ]
    actions = None
    if editable:
        actions = ft.Row(
            [
                icon_button(ft.Icons.ARROW_UPWARD, t("admin.news.move_up"), lambda _: on_move(card.id, -1), disabled=index == 0),
                icon_button(ft.Icons.ARROW_DOWNWARD, t("admin.news.move_down"), lambda _: on_move(card.id, 1),
                            disabled=index == count - 1),
                icon_button(ft.Icons.REMOVE_CIRCLE_OUTLINE, t("lists.remove"), lambda _: on_remove(card.id)),
            ],
            spacing=0,
            tight=True,
            alignment=ft.MainAxisAlignment.END,
        )
    row = ft.Row(main + ([actions] if actions and not compact else []), spacing=Space.SM,
                 vertical_alignment=ft.CrossAxisAlignment.CENTER)
    # On phones the controls get their own line so the title keeps the full width.
    content = ft.Column([row, actions], spacing=0, tight=True) if actions and compact else row
    return ft.Container(
        padding=Space.SM,
        border_radius=Radius.MD,
        on_click=lambda _: app.navigate(R.video(card.youtube_id)),
        ink=True,
        content=content,
    )


def list_body(app: AppContext, detail: ListDetail, editable: bool, reload: Callable[[], None]) -> ft.Control:
    if not detail.items:
        return empty_state(t("lists.list_empty"), t("lists.list_empty_hint"), icon=ft.Icons.PLAYLIST_ADD,
                           action_label=t("favorites.browse"), on_action=lambda _: app.navigate(R.VIDEOS))
    user_id = app.state.user.id if app.state.user else 0

    async def move(video_id: int, step: int) -> None:
        try:
            await app.run(app.services.library.move_item, user_id, detail.summary.id, video_id, step)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        reload()

    async def remove(video_id: int) -> None:
        try:
            await app.run(app.services.library.remove_from_list, user_id, detail.summary.id, video_id)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
            return
        app.toast(t("lists.removed"))
        reload()

    return ft.Column(
        [
            list_item_row(app, card, i, len(detail.items), editable,
                          lambda vid, step: app.page.run_task(move, vid, step), lambda vid: app.page.run_task(remove, vid))
            for i, card in enumerate(detail.items)
        ],
        spacing=2,
    )


@ft.component
def ListDetailPage() -> ft.Control:
    app = use_app()
    user = app.state.user
    raw_id = ft.use_route_params().get("list_id", "")
    try:
        list_id = int(raw_id)
    except ValueError:
        list_id = -1
    result = use_async(app, app.services.library.get_list, user.id, list_id, deps=[user.id, list_id])

    if isinstance(result.error, NotFoundError):
        return content_width(empty_state(t("lists.not_available"), None, icon=ft.Icons.PLAYLIST_REMOVE,
                                         action_label=t("lists.back"), on_action=lambda _: app.navigate(R.LISTS)))
    if result.error is not None:
        return content_width(error_state(on_retry=lambda _: result.reload()))
    detail: ListDetail | None = result.data
    if detail is None or detail.summary.id != list_id:
        return content_width(loading_state())
    summary = detail.summary

    def delete(_=None) -> None:
        async def run() -> None:
            try:
                await app.run(app.services.library.delete_list, user.id, summary.id)
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
                return
            app.toast(t("lists.deleted"))
            app.navigate(R.LISTS)

        confirm_dialog(app.page, t("lists.delete_confirm_title", name=summary.name), t("lists.delete_confirm_body"),
                       lambda: app.page.run_task(run))

    actions = ft.Row(
        [
            secondary_button(t("action.share"), lambda _: open_share_list(app, summary, lambda _s: result.reload()),
                             icon=ft.Icons.SHARE_OUTLINED),
            secondary_button(t("action.edit"), lambda _: open_list_form(app, summary, lambda _s: result.reload()),
                             icon=ft.Icons.EDIT_OUTLINED),
            ghost_button(t("action.delete"), delete, icon=ft.Icons.DELETE_OUTLINE, style=ft.ButtonStyle(color=ft.Colors.ERROR)),
        ],
        wrap=True,
        spacing=Space.XS,
    )
    return content_width(
        ft.Column(
            [
                ft.TextButton(content=ft.Row([ft.Icon(ft.Icons.ARROW_BACK, size=18), ft.Text(t("lists.back"))], spacing=6, tight=True),
                              on_click=lambda _: app.navigate(R.LISTS)),
                page_header(summary.name, summary.description),
                ft.Row([privacy_chip(summary.privacy), muted(tp("lists.video_count", summary.video_count), size=13)],
                       spacing=Space.SM),
                actions,
                list_body(app, detail, True, result.reload),
            ],
            spacing=Space.MD,
        ),
        padding_v=Space.LG,
    )


@ft.component
def SharedListPage() -> ft.Control:
    app = use_app()
    share_id = ft.use_route_params().get("share_id", "")
    viewer = app.state.user.id if app.state.user else None
    result = use_async(app, app.services.library.shared_list, share_id, viewer, deps=[share_id, viewer])

    if result.error is not None:
        return content_width(empty_state(t("lists.not_available"), t("lists.not_available_hint"), icon=ft.Icons.LINK_OFF,
                                         action_label=t("nav.videos"), on_action=lambda _: app.navigate(R.VIDEOS)))
    detail: ListDetail | None = result.data
    if detail is None or detail.summary.share_id != share_id:
        return content_width(loading_state())
    summary = detail.summary
    owner_link = ft.Container(
        content=ft.Text(t("lists.shared_by", name=detail.owner_name), size=13.5, color=ft.Colors.PRIMARY),
        on_click=lambda _: app.navigate(R.public_profile(detail.owner_id)),
    )
    controls: list[ft.Control] = [
        page_header(summary.name, summary.description, overline=t("lists.shared_list")),
        ft.Row([owner_link, muted("· " + tp("lists.video_count", summary.video_count), size=13.5)], spacing=6, wrap=True),
    ]
    if detail.is_owner:
        controls.append(secondary_button(t("lists.open_own"), lambda _: app.navigate(R.list_detail(summary.id)),
                                         icon=ft.Icons.EDIT_OUTLINED))
    if detail.items:
        controls.append(card_grid([video_tile(c, lambda vid: app.navigate(R.video(vid))) for c in detail.items]))
    else:
        controls.append(empty_state(t("lists.list_empty"), None, icon=ft.Icons.PLAYLIST_PLAY))
    return content_width(ft.Column(controls, spacing=Space.MD))


@ft.component
def PublicProfilePage() -> ft.Control:
    app = use_app()
    raw_id = ft.use_route_params().get("user_id", "")
    try:
        user_id = int(raw_id)
    except ValueError:
        user_id = -1
    result = use_async(app, app.services.library.public_profile, user_id, deps=[user_id])
    if result.error is not None:
        return content_width(empty_state(t("profile.not_found"), None, icon=ft.Icons.PERSON_OFF_OUTLINED,
                                         action_label=t("errors.go_home"), on_action=lambda _: app.navigate(R.HOME)))
    profile = result.data
    if profile is None or profile.id != user_id:
        return content_width(loading_state())
    header = ft.Row(
        [
            avatar(profile.initials, profile.avatar_path, radius=34),
            ft.Column(
                [
                    ft.Text(profile.full_name, size=26, weight=ft.FontWeight.W_700),
                    ft.Row([muted(t("profile.member_since", date=format_date(profile.member_since)), size=13.5),
                            *([status_chip(t("admin.users.role.admin"), "success")] if profile.is_admin else [])],
                           spacing=Space.SM, wrap=True),
                ],
                spacing=4,
                tight=True,
                expand=True,
            ),
        ],
        spacing=Space.MD,
    )
    controls: list[ft.Control] = [header]
    if profile.bio:
        controls.append(ft.Text(profile.bio, size=15, selectable=True))
    controls.append(title(t("profile.public_lists")))
    if profile.lists:
        controls.append(card_grid([list_card(s, lambda _, s=s: app.navigate(R.shared_list(s.share_id))) for s in profile.lists]))
    else:
        controls.append(muted(t("profile.no_public_lists"), size=14))
    return content_width(ft.Column(controls, spacing=Space.LG), padding_v=Space.LG)


__all__ = ["FavoritesPage", "ListDetailPage", "ListsPage", "PublicProfilePage", "SharedListPage", "open_add_to_list"]
