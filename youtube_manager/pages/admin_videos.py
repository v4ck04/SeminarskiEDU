"""Administrator video catalogue (list, add by YouTube address, edit, delete, sync) and categories."""

from __future__ import annotations

import flet as ft

from core.exceptions import NotFoundError, ValidationError
from i18n import format_date, t, tp
from pages.auth import field_error
from pages.profile import panel
from services.admin_service import CATEGORY_MAX, CATEGORY_MIN, VIDEO_DESCRIPTION_MAX, VIDEO_STATUS_FILTERS, VIDEO_TITLE_MAX
from services.dto import AdminVideoRow, CategoryRow, VideoInput
from state.context import AppContext, use_app
from state.hooks import use_async, use_query_params
from ui.components import (
    confirm_dialog,
    dropdown,
    empty_state,
    error_state,
    ghost_button,
    icon_button,
    loading_state,
    muted,
    page_header,
    paginator,
    primary_button,
    search_field,
    secondary_button,
    status_chip,
    text_field,
    thumbnail,
    title,
)
from ui.components.video import views_label
from ui.navigation.routes import R
from ui.theme import Radius, Space

STATUS_TONES = {"published": "success", "draft": "neutral", "hidden": "warning"}
ALL = "sve"
NONE = "bez"


def video_status_label(status: str) -> str:
    return t(f"admin.videos.status.{status}")


async def run_sync(app: AppContext, on_done=None) -> None:  # noqa: ANN001
    app.toast(t("admin.videos.sync_started"))
    try:
        result = await app.run(app.services.youtube.sync, app.state.user.id)
    except Exception as exc:  # noqa: BLE001
        app.toast_error(exc)
        return
    app.toast(tp("admin.videos.sync_done", result.created + result.updated))
    if on_done:
        on_done()


# --- list ---------------------------------------------------------------------------------
def video_row(app: AppContext, row: AdminVideoRow, on_delete) -> ft.Container:  # noqa: ANN001
    chips: list[ft.Control] = [status_chip(video_status_label(row.status), STATUS_TONES.get(row.status, "neutral"))]
    if row.category_name:
        chips.append(status_chip(row.category_name))
    if row.is_featured:
        chips.append(status_chip(t("common.featured"), "success"))
    chips.append(status_chip(t(f"admin.videos.source.{row.source}")))
    meta = [views_label(row.view_count)]
    if row.published_at:
        meta.append(format_date(row.published_at))
    actions: list[ft.Control] = []
    if row.status == "published":
        actions.append(icon_button(ft.Icons.OPEN_IN_NEW, t("admin.videos.open_public"), lambda _: app.navigate(R.video(row.youtube_id))))
    actions += [
        icon_button(ft.Icons.EDIT_OUTLINED, t("action.edit"), lambda _: app.navigate(R.admin_video_edit(row.id))),
        icon_button(ft.Icons.DELETE_OUTLINE, t("action.delete"), lambda _: on_delete(row), icon_color=ft.Colors.ERROR),
    ]
    phone = app.state.is_phone
    return ft.Container(
        padding=Space.SM,
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        border_radius=Radius.MD,
        on_click=lambda _: app.navigate(R.admin_video_edit(row.id)),
        content=ft.Row(
            [
                ft.Container(thumbnail(row.thumbnail_url, play_icon=False, radius=Radius.SM), width=96 if phone else 150),
                ft.Column(
                    [
                        ft.Text(row.title, size=15, weight=ft.FontWeight.W_600, max_lines=2, overflow=ft.TextOverflow.ELLIPSIS),
                        ft.Row(chips, spacing=6, wrap=True, run_spacing=4),
                        muted(" · ".join(meta), size=12.5),
                    ],
                    spacing=6,
                    tight=True,
                    expand=True,
                ),
                ft.Column(actions, spacing=0, tight=True) if phone else ft.Row(actions, spacing=0, tight=True),
            ],
            spacing=Space.SM,
            vertical_alignment=ft.CrossAxisAlignment.CENTER,
        ),
    )


@ft.component
def AdminVideosPage() -> ft.Control:
    app = use_app()
    user_id = app.state.user.id
    params = use_query_params()
    query = params.get("q", "")
    status = params.get("status", "all")
    if status not in VIDEO_STATUS_FILTERS:
        status = "all"
    category = params.get("kategorija", ALL)
    try:
        category_id = 0 if category == NONE else (int(category) if category != ALL else None)
    except ValueError:
        category_id = None
    try:
        page_number = max(1, int(params.get("strana", "1")))
    except ValueError:
        page_number = 1
    draft, set_draft = ft.use_state(query)
    ft.use_effect(lambda: set_draft(query), [query])
    result = use_async(app, app.services.admin.videos, user_id, query, status, category_id, page_number,
                       deps=[user_id, query, status, category_id, page_number])
    categories = use_async(app, app.services.admin.categories, user_id, deps=[user_id])
    configured = use_async(app, app.services.youtube.is_configured, deps=[])

    def go(q: str = query, st: str = status, cat: str = category, page: int = 1) -> None:
        app.navigate(R.with_query(R.ADMIN_VIDEOS, q=q, status="" if st == "all" else st, kategorija="" if cat == ALL else cat,
                                  strana=page))

    def delete(row: AdminVideoRow) -> None:
        async def run() -> None:
            try:
                await app.run(app.services.admin.delete_video, user_id, row.id)
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
                return
            app.toast(t("admin.videos.deleted"))
            result.reload()

        confirm_dialog(app.page, t("admin.videos.delete_confirm_title", title=row.title), t("admin.videos.delete_confirm_body"),
                       lambda: app.page.run_task(run))

    category_options = [(ALL, t("videos.all_categories")), (NONE, t("admin.videos.no_category"))] + [
        (str(c.id), c.name) for c in (categories.data or [])
    ]
    filters = ft.ResponsiveRow(
        [
            ft.Container(search_field(draft, lambda e: set_draft(e.control.value or ""), t("search.placeholder_videos"),
                                      on_submit=lambda e: go(q=e.control.value or "")), col={"xs": 12, "md": 5}),
            ft.Container(dropdown(t("filter.category"), category, category_options, lambda e: go(cat=e.control.value or ALL),
                                  dense=True, expand=True), col={"xs": 12, "sm": 6, "md": 3}),
            ft.Container(dropdown(t("admin.news.status"), status,
                                  [("all", t("admin.news.filter_all"))] + [(s, video_status_label(s)) for s in VIDEO_STATUS_FILTERS[1:]],
                                  lambda e: go(st=e.control.value or "all"), dense=True, expand=True),
                         col={"xs": 12, "sm": 6, "md": 4}),
        ],
        spacing=Space.SM,
        run_spacing=Space.SM,
        vertical_alignment=ft.CrossAxisAlignment.CENTER,
    )
    data = result.data
    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif data is None:
        body = loading_state()
    elif data.total == 0:
        body = empty_state(t("search.no_results", query=query) if query else t("videos.empty"), None, icon=ft.Icons.VIDEO_LIBRARY_OUTLINED,
                           action_label=t("admin.videos.add"), on_action=lambda _: app.navigate(R.ADMIN_VIDEO_NEW))
    else:
        body = ft.Column(
            [
                muted(tp("videos.results", data.total), size=13.5),
                ft.Column([video_row(app, row, delete) for row in data.items], spacing=Space.SM),
                paginator(data.page, data.pages, lambda p: go(page=p)),
            ],
            spacing=Space.MD,
        )
    buttons: list[ft.Control] = []
    if configured.data:
        buttons.append(secondary_button(t("admin.videos.sync"), lambda _: app.page.run_task(run_sync, app, result.reload),
                                        icon=ft.Icons.SYNC))
    buttons.append(primary_button(t("admin.videos.add"), lambda _: app.navigate(R.ADMIN_VIDEO_NEW), icon=ft.Icons.ADD))
    return ft.Column(
        [
            page_header(t("admin.videos.title"), t("admin.videos.subtitle")),
            ft.Row(buttons, spacing=Space.SM, wrap=True),
            filters,
            body,
        ],
        spacing=Space.LG,
    )


# --- editor ---------------------------------------------------------------------------------
@ft.component
def VideoEditor(initial: AdminVideoRow | None, initial_description: str) -> ft.Control:
    app = use_app()
    user_id = app.state.user.id
    categories = use_async(app, app.services.admin.categories, user_id, deps=[user_id])
    url, set_url = ft.use_state("")
    title_text, set_title = ft.use_state(initial.title if initial else "")
    description, set_description = ft.use_state(initial_description)
    category, set_category = ft.use_state(str(initial.category_id) if initial and initial.category_id else NONE)
    status, set_status = ft.use_state(initial.status if initial else "published")
    featured, set_featured = ft.use_state(initial.is_featured if initial else False)
    errors, set_errors = ft.use_state({})
    busy, set_busy = ft.use_state(False)
    preview_id, set_preview_id = ft.use_state(initial.youtube_id if initial else None)

    def edit(setter, field: str):  # noqa: ANN001, ANN202
        def handler(e: ft.Event) -> None:
            setter(e.control.value or "")
            if field in errors:
                set_errors({k: v for k, v in errors.items() if k != field})

        return handler

    async def fetch(_=None) -> None:
        set_busy(True)
        try:
            data = await app.run(app.services.admin.fetch_video_metadata, user_id, url)
        except ValidationError as exc:
            set_errors(exc.field_errors)
        except Exception:  # noqa: BLE001
            app.toast(t("admin.videos.metadata_failed"), error=True)
            from utils.validators import extract_youtube_id

            set_preview_id(extract_youtube_id(url))
        else:
            set_title(data["title"])
            set_description(data["description"])
            set_preview_id(data["youtube_id"])
            app.toast(t("admin.videos.metadata_fetched"))
        finally:
            set_busy(False)

    async def save(_=None) -> None:
        if busy:
            return
        set_busy(True)
        form = VideoInput(url=url, title=title_text, description=description,
                          category_id=None if category == NONE else int(category), status=status, is_featured=featured)
        try:
            saved = await app.run(app.services.admin.save_video, user_id, initial.id if initial else None, form)
        except ValidationError as exc:
            set_errors(exc.field_errors)
            app.toast(t("errors.validation"), error=True)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            app.toast(t("admin.videos.saved"))
            if initial is None:
                app.navigate(R.admin_video_edit(saved.id))
        finally:
            set_busy(False)

    fields: list[ft.Control] = []
    if initial is None:
        fields.append(
            ft.ResponsiveRow(
                [
                    ft.Container(text_field(t("admin.videos.url"), url, edit(set_url, "url"), hint=t("admin.videos.url_hint"),
                                            error=field_error(errors, "url"), keyboard=ft.KeyboardType.URL, autofocus=True,
                                            on_submit=fetch), col={"xs": 12, "md": 8}),
                    ft.Container(secondary_button(t("admin.videos.fetch_metadata"), fetch, icon=ft.Icons.DOWNLOAD,
                                                  disabled=busy or not url.strip()), col={"xs": 12, "md": 4},
                                 padding=ft.Padding.only(top=6)),
                ],
                spacing=Space.SM,
                run_spacing=Space.SM,
            )
        )
    fields += [
        text_field(t("admin.videos.video_title"), title_text, edit(set_title, "title"), max_length=VIDEO_TITLE_MAX,
                   error=field_error(errors, "title", min=1, max=VIDEO_TITLE_MAX)),
        text_field(t("admin.videos.description"), description, edit(set_description, "description"), multiline=True, min_lines=8,
                   max_length=VIDEO_DESCRIPTION_MAX, error=field_error(errors, "description", max=VIDEO_DESCRIPTION_MAX)),
    ]
    if initial is not None and initial.source == "api":
        fields.append(muted(t("admin.videos.api_note"), size=12.5))

    options = [(NONE, t("admin.videos.no_category"))] + [(str(c.id), c.name) for c in (categories.data or [])]
    side: list[ft.Control] = []
    if preview_id:
        from services.dto import default_thumbnail

        side.append(thumbnail(initial.thumbnail_url if initial else default_thumbnail(preview_id), play_icon=False, radius=Radius.SM))
    side += [
        title(t("admin.news.settings"), size=15),
        ft.RadioGroup(value=status, on_change=lambda e: set_status(e.control.value or "published"),
                      content=ft.Column([ft.Radio(value=s, label=video_status_label(s)) for s in ("published", "draft", "hidden")],
                                        spacing=0, tight=True)),
        muted(t(f"admin.videos.status_hint.{status}"), size=12.5),
        ft.Container(dropdown(t("admin.videos.category"), category, options, lambda e: set_category(e.control.value or NONE),
                              expand=True)),
        ft.Switch(label=t("admin.videos.featured"), value=featured, on_change=lambda e: set_featured(bool(e.control.value))),
        primary_button(t("action.save"), save, icon=ft.Icons.SAVE_OUTLINED, disabled=busy),
    ]
    if initial is not None and initial.status == "published":
        side.append(secondary_button(t("admin.videos.open_public"), lambda _: app.navigate(R.video(initial.youtube_id)),
                                     icon=ft.Icons.OPEN_IN_NEW))
    return ft.Column(
        [
            ft.TextButton(content=ft.Row([ft.Icon(ft.Icons.ARROW_BACK, size=18), ft.Text(t("admin.videos.back"))], spacing=6, tight=True),
                          on_click=lambda _: app.navigate(R.ADMIN_VIDEOS)),
            page_header(t("admin.videos.edit") if initial else t("admin.videos.add")),
            ft.ResponsiveRow(
                [ft.Container(panel(fields), col={"xs": 12, "lg": 8}), ft.Container(panel(side), col={"xs": 12, "lg": 4})],
                spacing=Space.LG,
                run_spacing=Space.LG,
            ),
        ],
        spacing=Space.MD,
    )


@ft.component
def AdminVideoEditPage() -> ft.Control:
    app = use_app()
    raw = ft.use_route_params().get("video_id", "novi")
    try:
        video_id: int | None = None if raw == "novi" else int(raw)
    except ValueError:
        video_id = -1

    def load():  # noqa: ANN202
        if video_id is None:
            return None
        if video_id < 0:
            raise NotFoundError("videos.not_found")
        return app.services.admin.get_video(app.state.user.id, video_id)

    result = use_async(app, load, deps=[video_id])
    if video_id is None:
        # A key per video: without it the "new" form would keep the state of the last edited video.
        return VideoEditor(None, "", key="new")
    if isinstance(result.error, NotFoundError):
        return empty_state(t("videos.not_found"), None, icon=ft.Icons.VIDEOCAM_OFF_OUTLINED,
                           action_label=t("admin.videos.back"), on_action=lambda _: app.navigate(R.ADMIN_VIDEOS))
    if result.error is not None:
        return error_state(on_retry=lambda _: result.reload())
    if result.data is None or result.data[0].id != video_id:
        return loading_state()
    row, description = result.data
    return VideoEditor(row, description, key=f"video-{row.id}")


# --- categories ----------------------------------------------------------------------------
def open_category_form(app: AppContext, existing: CategoryRow | None, on_saved) -> None:  # noqa: ANN001
    @ft.component
    def Form() -> ft.Control:
        name, set_name = ft.use_state(existing.name if existing else "")
        error, set_error = ft.use_state(None)

        async def save(_=None) -> None:
            try:
                await app.run(app.services.admin.save_category, app.state.user.id, existing.id if existing else None, name)
            except ValidationError as exc:
                set_error(field_error(exc.field_errors, "name", min=CATEGORY_MIN, max=CATEGORY_MAX))
                return
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
                return
            app.close_dialog()
            app.toast(t("admin.categories.saved"))
            on_saved()

        return ft.Container(
            width=400,
            content=ft.Column(
                [
                    title(t("admin.categories.edit") if existing else t("admin.categories.add"), size=18),
                    text_field(t("admin.categories.name"), name, lambda e: set_name(e.control.value or ""), error=error,
                               max_length=CATEGORY_MAX, autofocus=True, on_submit=save),
                    ft.Row([ghost_button(t("action.cancel"), lambda _: app.close_dialog()), primary_button(t("action.save"), save)],
                           alignment=ft.MainAxisAlignment.END),
                ],
                spacing=Space.SM,
                tight=True,
                horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
            ),
        )

    app.show_dialog(lambda: ft.AlertDialog(content=ft.Container(content=Form()), content_padding=Space.LG))


@ft.component
def AdminCategoriesPage() -> ft.Control:
    app = use_app()
    user_id = app.state.user.id
    result = use_async(app, app.services.admin.categories, user_id, deps=[user_id])

    def delete(row: CategoryRow) -> None:
        async def run() -> None:
            try:
                await app.run(app.services.admin.delete_category, user_id, row.id)
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
                return
            app.toast(t("admin.categories.deleted"))
            result.reload()

        confirm_dialog(app.page, t("admin.categories.delete_confirm_title", name=row.name),
                       tp("admin.categories.delete_confirm_body", row.video_count), lambda: app.page.run_task(run))

    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif result.data is None:
        body = loading_state()
    elif not result.data:
        body = empty_state(t("admin.categories.empty"), t("admin.categories.empty_hint"), icon=ft.Icons.LABEL_OUTLINE,
                           action_label=t("admin.categories.add"), on_action=lambda _: open_category_form(app, None, result.reload))
    else:
        body = ft.Column(
            [
                ft.Container(
                    padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=Space.SM),
                    bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
                    border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
                    border_radius=Radius.MD,
                    content=ft.Row(
                        [
                            ft.Icon(ft.Icons.LABEL_OUTLINE, color=ft.Colors.PRIMARY, size=20),
                            ft.Column([ft.Text(c.name, size=15, weight=ft.FontWeight.W_600),
                                       muted(f"/{c.slug} · " + tp("lists.video_count", c.video_count), size=12.5)],
                                      spacing=2, tight=True, expand=True),
                            icon_button(ft.Icons.VIDEO_LIBRARY_OUTLINED, t("admin.categories.show_videos"),
                                        lambda _, c=c: app.navigate(R.with_query(R.ADMIN_VIDEOS, kategorija=c.id))),
                            icon_button(ft.Icons.EDIT_OUTLINED, t("action.edit"),
                                        lambda _, c=c: open_category_form(app, c, result.reload)),
                            icon_button(ft.Icons.DELETE_OUTLINE, t("action.delete"), lambda _, c=c: delete(c), icon_color=ft.Colors.ERROR),
                        ],
                        spacing=Space.SM,
                        vertical_alignment=ft.CrossAxisAlignment.CENTER,
                    ),
                )
                for c in result.data
            ],
            spacing=Space.SM,
        )
    return ft.Column(
        [
            page_header(t("admin.categories.title"), t("admin.categories.subtitle")),
            ft.Row([primary_button(t("admin.categories.add"), lambda _: open_category_form(app, None, result.reload), icon=ft.Icons.ADD)]),
            body,
        ],
        spacing=Space.LG,
    )


__all__ = ["AdminCategoriesPage", "AdminVideoEditPage", "AdminVideosPage", "run_sync"]
