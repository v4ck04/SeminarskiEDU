"""Administrator news management: list with search and status filter, and the editor.

The editor writes the article (Markdown with live preview), sets status and
scheduling, and manages the cover image and gallery. Images can be added only
after the article has been saved once, because they belong to a stored row.
"""

from __future__ import annotations

import asyncio

import flet as ft

from core.exceptions import NotFoundError, ValidationError
from i18n import format_date, format_datetime, format_datetime_input, t, tp
from pages.auth import field_error
from pages.profile import panel
from services.dto import AdminNewsRow, NewsEditData, NewsImageItem, NewsInput
from services.news_service import BODY_MAX, CAPTION_MAX, EXCERPT_MAX, MAX_GALLERY_IMAGES, STATUS_FILTERS, TITLE_MAX, TITLE_MIN
from state.context import AppContext, use_app
from state.hooks import use_async, use_query_params
from ui.components import (
    confirm_dialog,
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
from ui.components.markdown import markdown_view
from ui.navigation.routes import R
from ui.theme import Radius, Space

SEARCH_DEBOUNCE_SECONDS = 0.45
NEW = "nova"
STATUS_TONES = {"draft": "neutral", "scheduled": "warning", "published": "success"}


def _list_route(query: str = "", status: str = "all", page: int = 1) -> str:
    from urllib.parse import urlencode

    params = {k: v for k, v in (("q", query.strip()), ("status", "" if status == "all" else status),
                                ("strana", str(page) if page > 1 else "")) if v}
    return f"{R.ADMIN_NEWS}?{urlencode(params)}" if params else R.ADMIN_NEWS


def status_label(status: str) -> str:
    return t(f"admin.news.status.{status}")


# --- list ---------------------------------------------------------------------------
def news_row(app: AppContext, row: AdminNewsRow, on_delete) -> ft.Container:  # noqa: ANN001
    chips: list[ft.Control] = [status_chip(status_label(row.status), STATUS_TONES.get(row.status, "neutral"))]
    chips.append(status_chip(t("admin.news.live"), "success") if row.is_live else status_chip(t("admin.news.not_live")))
    if row.is_featured:
        chips.append(status_chip(t("common.featured")))
    meta = [t("admin.news.updated", date=format_date(row.updated_at))]
    if row.status == "scheduled" and row.publish_at and not row.is_live:
        meta.insert(0, t("admin.news.scheduled_for", date=format_datetime(row.publish_at)))
    if row.author_name:
        meta.append(row.author_name)
    actions: list[ft.Control] = []
    if row.is_live:
        actions.append(icon_button(ft.Icons.OPEN_IN_NEW, t("admin.news.open_public"), lambda _: app.navigate(R.news_item(row.slug))))
    actions += [
        icon_button(ft.Icons.EDIT_OUTLINED, t("action.edit"), lambda _: app.navigate(R.admin_news_edit(row.id))),
        icon_button(ft.Icons.DELETE_OUTLINE, t("action.delete"), lambda _: on_delete(row), icon_color=ft.Colors.ERROR),
    ]
    return ft.Container(
        padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=Space.SM),
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        border_radius=Radius.MD,
        on_click=lambda _: app.navigate(R.admin_news_edit(row.id)),
        content=ft.Row(
            [
                ft.Column(
                    [
                        ft.Text(row.title, size=15.5, weight=ft.FontWeight.W_600, max_lines=2, overflow=ft.TextOverflow.ELLIPSIS),
                        ft.Row(chips, spacing=6, wrap=True, run_spacing=4),
                        muted(" · ".join(meta), size=12.5),
                    ],
                    spacing=6,
                    tight=True,
                    expand=True,
                ),
                ft.Row(actions, spacing=0, tight=True),
            ],
            vertical_alignment=ft.CrossAxisAlignment.CENTER,
        ),
    )


@ft.component
def AdminNewsPage() -> ft.Control:
    app = use_app()
    params = use_query_params()
    query = params.get("q", "")
    status = params.get("status", "all")
    if status not in STATUS_FILTERS:
        status = "all"
    try:
        page_number = max(1, int(params.get("strana", "1")))
    except ValueError:
        page_number = 1
    draft, set_draft = ft.use_state(query)
    typed = ft.use_ref(query)
    ft.use_effect(lambda: set_draft(query), [query])
    user_id = app.state.user.id if app.state.user else 0
    result = use_async(app, app.services.news.admin_list, user_id, query, status, page_number,
                       deps=[user_id, query, status, page_number])

    def on_type(e: ft.Event) -> None:
        value = e.control.value or ""
        typed.current = value
        set_draft(value)

        async def apply_when_idle() -> None:
            await asyncio.sleep(SEARCH_DEBOUNCE_SECONDS)
            if typed.current == value and value.strip() != query:
                app.navigate(_list_route(value, status))

        app.page.run_task(apply_when_idle)

    def delete(row: AdminNewsRow) -> None:
        async def run() -> None:
            try:
                await app.run(app.services.news.delete, user_id, row.id)
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
            else:
                app.toast(t("admin.news.deleted"))
                result.reload()

        confirm_dialog(app.page, t("admin.news.delete_confirm_title", title=row.title), t("admin.news.delete_confirm_body"),
                       lambda: app.page.run_task(run))

    filters = ft.Row(
        [
            ft.Chip(
                label=ft.Text(t("admin.news.filter_all") if value == "all" else status_label(value)),
                selected=status == value,
                show_checkmark=False,
                on_select=lambda _, v=value: app.navigate(_list_route(query, v)),
            )
            for value in STATUS_FILTERS
        ],
        spacing=Space.XS,
        wrap=True,
    )
    search = search_field(
        draft, on_type, t("search.placeholder_news"), on_submit=lambda e: app.navigate(_list_route(e.control.value or "", status)),
        suffix=ft.IconButton(ft.Icons.CLOSE, icon_size=18, tooltip=t("action.clear_filters"),
                             on_click=lambda _: app.navigate(_list_route("", status))) if draft else None,
    )

    data = result.data
    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif data is None:
        body = loading_state()
    elif data.total == 0:
        body = (
            empty_state(t("search.no_results", query=query) if query else t("admin.news.empty"), t("search.no_results_hint") if query else None,
                        icon=ft.Icons.SEARCH_OFF, action_label=t("action.clear_filters"), on_action=lambda _: app.navigate(R.ADMIN_NEWS))
            if query or status != "all"
            else empty_state(t("admin.news.empty"), t("admin.news.empty_hint"), icon=ft.Icons.ARTICLE_OUTLINED,
                             action_label=t("admin.news.new"), on_action=lambda _: app.navigate(R.ADMIN_NEWS_NEW))
        )
    else:
        body = ft.Column(
            [
                muted(tp("news.results", data.total), size=13.5),
                ft.Column([news_row(app, row, delete) for row in data.items], spacing=Space.SM,
                          opacity=0.55 if result.loading else 1),
                paginator(data.page, data.pages, lambda p: app.navigate(_list_route(query, status, p))),
            ],
            spacing=Space.MD,
        )

    return ft.Column(
        [
            ft.Row(
                [
                    ft.Container(page_header(t("admin.news.title"), t("admin.news.subtitle")), expand=True),
                    primary_button(t("admin.news.new"), lambda _: app.navigate(R.ADMIN_NEWS_NEW), icon=ft.Icons.ADD),
                ],
                vertical_alignment=ft.CrossAxisAlignment.END,
            ),
            ft.ResponsiveRow(
                [ft.Container(search, col={"xs": 12, "md": 6}), ft.Container(filters, col={"xs": 12, "md": 6})],
                spacing=Space.SM,
                run_spacing=Space.SM,
                vertical_alignment=ft.CrossAxisAlignment.CENTER,
            ),
            body,
        ],
        spacing=Space.LG,
    )


# --- editor -------------------------------------------------------------------------
@ft.component
def ImageRow(app: AppContext, image: NewsImageItem, index: int, count: int, on_change) -> ft.Control:  # noqa: ANN001
    """One gallery image with its caption, order and removal controls."""
    caption, set_caption = ft.use_state(image.caption or "")
    saved = ft.use_ref(image.caption or "")
    error, set_error = ft.use_state(None)
    user_id = app.state.user.id if app.state.user else 0

    async def save_caption(_=None) -> None:
        if caption.strip() == (saved.current or "").strip():
            return
        try:
            await app.run(app.services.news.update_caption, user_id, image.id, caption)
        except ValidationError as exc:
            set_error(field_error(exc.field_errors, "caption", max=CAPTION_MAX))
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            saved.current = caption
            set_error(None)
            app.toast(t("admin.news.caption_saved"))

    async def act(fn, *args) -> None:  # noqa: ANN001, ANN002
        try:
            on_change(await app.run(fn, user_id, *args))
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)

    news = app.services.news
    return ft.Container(
        padding=Space.SM,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        border_radius=Radius.SM,
        content=ft.Row(
            [
                ft.Container(thumbnail(image.path, play_icon=False, radius=Radius.SM), width=128),
                ft.Column(
                    [
                        text_field(t("admin.news.caption"), caption, lambda e: set_caption(e.control.value or ""), error=error,
                                   max_length=CAPTION_MAX, dense=True, on_submit=save_caption, on_blur=save_caption),
                        ft.Row(
                            [
                                icon_button(ft.Icons.ARROW_UPWARD, t("admin.news.move_up"),
                                            lambda _: app.page.run_task(act, news.move_image, image.id, -1), disabled=index == 0),
                                icon_button(ft.Icons.ARROW_DOWNWARD, t("admin.news.move_down"),
                                            lambda _: app.page.run_task(act, news.move_image, image.id, 1), disabled=index == count - 1),
                                icon_button(ft.Icons.DELETE_OUTLINE, t("admin.news.image_remove"),
                                            lambda _: app.page.run_task(act, news.remove_image, image.id), icon_color=ft.Colors.ERROR),
                            ],
                            spacing=0,
                        ),
                    ],
                    spacing=4,
                    tight=True,
                    expand=True,
                    horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
                ),
            ],
            vertical_alignment=ft.CrossAxisAlignment.START,
            spacing=Space.SM,
        ),
    )


@ft.component
def NewsEditor(initial: NewsEditData | None) -> ft.Control:
    app = use_app()
    user_id = app.state.user.id if app.state.user else 0
    data, set_data = ft.use_state(initial)
    title_text, set_title = ft.use_state(initial.title if initial else "")
    excerpt, set_excerpt = ft.use_state(initial.excerpt if initial else "")
    body, set_body = ft.use_state(initial.body if initial else "")
    embed, set_embed = ft.use_state(initial.embed_url if initial else "")
    status, set_status = ft.use_state(initial.status if initial else "draft")
    publish_text, set_publish_text = ft.use_state(
        format_datetime_input(initial.publish_at) if initial and initial.status == "scheduled" and initial.publish_at else ""
    )
    featured, set_featured = ft.use_state(initial.is_featured if initial else False)
    preview, set_preview = ft.use_state(False)
    errors, set_errors = ft.use_state({})
    busy, set_busy = ft.use_state(False)
    uploading, set_uploading = ft.use_state(False)

    def edit(setter, field: str):  # noqa: ANN001, ANN202
        def handler(e: ft.Event) -> None:
            setter(e.control.value or "")
            if field in errors:
                set_errors({k: v for k, v in errors.items() if k != field})

        return handler

    async def save(_=None) -> None:
        if busy:
            return
        set_busy(True)
        set_errors({})
        form = NewsInput(title=title_text, excerpt=excerpt, body=body, embed_url=embed, status=status,
                         publish_at_text=publish_text, is_featured=featured)
        try:
            saved: NewsEditData = await app.run(app.services.news.save, user_id, data.id if data else None, form)
        except ValidationError as exc:
            set_errors(exc.field_errors)
            app.toast(t("errors.validation"), error=True)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            set_data(saved)
            if saved.status == "scheduled" and saved.publish_at and not saved.is_live:
                app.toast(t("admin.news.saved_scheduled", date=format_datetime(saved.publish_at)))
            elif saved.status == "published" and (data is None or not data.is_live):
                app.toast(t("admin.news.published"))
            else:
                app.toast(t("admin.news.saved"))
            if data is None:
                app.navigate(R.admin_news_edit(saved.id))
        finally:
            set_busy(False)

    async def upload(kind: str) -> None:
        try:
            files = await app.pick_images(multiple=kind == "gallery")
            if not files:
                return
            set_uploading(True)
            news = app.services.news
            if kind == "cover":
                updated = await app.run(news.set_cover, user_id, data.id, files[0])
            else:
                updated = await app.run(news.add_images, user_id, data.id, files)
        except ValidationError as exc:
            key = next(iter(exc.field_errors.values()), "errors.validation")
            app.toast(t(key, max=app.services.settings.max_upload_mb), error=True)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            set_data(updated)
            app.toast(t("admin.news.uploaded") if kind == "gallery" else t("admin.news.saved"))
        finally:
            set_uploading(False)

    async def remove_cover(_=None) -> None:
        try:
            set_data(await app.run(app.services.news.remove_cover, user_id, data.id))
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)

    def delete(_=None) -> None:
        async def run() -> None:
            try:
                await app.run(app.services.news.delete, user_id, data.id)
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
            else:
                app.toast(t("admin.news.deleted"))
                app.navigate(R.ADMIN_NEWS)

        confirm_dialog(app.page, t("admin.news.delete_confirm_title", title=data.title), t("admin.news.delete_confirm_body"),
                       lambda: app.page.run_task(run))

    # --- writing column -----------------------------------------------------------
    def mode_pill(label: str, icon: ft.IconData, active: bool, on_click) -> ft.Container:  # noqa: ANN001
        return ft.Container(
            content=ft.Row([ft.Icon(icon, size=16, color=ft.Colors.ON_SECONDARY_CONTAINER if active else ft.Colors.ON_SURFACE_VARIANT),
                            ft.Text(label, size=13.5, weight=ft.FontWeight.W_600,
                                    color=ft.Colors.ON_SECONDARY_CONTAINER if active else ft.Colors.ON_SURFACE_VARIANT)],
                           spacing=6, tight=True),
            padding=ft.Padding.symmetric(horizontal=14, vertical=8),
            border_radius=Radius.PILL,
            bgcolor=ft.Colors.SECONDARY_CONTAINER if active else None,
            border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
            on_click=on_click,
            ink=True,
        )

    tab_row = ft.Row(
        [
            mode_pill(t("admin.news.write"), ft.Icons.EDIT_OUTLINED, not preview, lambda _: set_preview(False)),
            mode_pill(t("admin.news.preview"), ft.Icons.VISIBILITY_OUTLINED, preview, lambda _: set_preview(True)),
        ],
        spacing=Space.XS,
    )
    if preview:
        body_control: ft.Control = ft.Container(
            padding=Space.MD,
            border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
            border_radius=Radius.SM,
            content=ft.Column(
                [
                    ft.Text(title_text or t("admin.news.news_title"), size=24, weight=ft.FontWeight.W_700),
                    *([muted(excerpt, size=15)] if excerpt else []),
                    markdown_view(app, body) if body.strip() else muted(t("admin.news.body_hint"), size=13.5),
                ],
                spacing=Space.SM,
                tight=True,
            ),
        )
    else:
        body_control = text_field(t("admin.news.body"), body, edit(set_body, "body"),
                                  error=field_error(errors, "body", min=1, max=BODY_MAX), hint=t("admin.news.body_hint"),
                                  multiline=True, min_lines=14, max_length=BODY_MAX)
    writing = panel(
        [
            text_field(t("admin.news.news_title"), title_text, edit(set_title, "title"),
                       error=field_error(errors, "title", min=TITLE_MIN, max=TITLE_MAX), max_length=TITLE_MAX),
            text_field(t("admin.news.excerpt"), excerpt, edit(set_excerpt, "excerpt"),
                       error=field_error(errors, "excerpt", max=EXCERPT_MAX), multiline=True, min_lines=2, max_length=EXCERPT_MAX),
            tab_row,
            body_control,
            text_field(t("admin.news.embed"), embed, edit(set_embed, "embed_url"), error=field_error(errors, "embed_url"),
                       hint="https://www.youtube.com/watch?v=…", keyboard=ft.KeyboardType.URL),
        ]
    )

    # --- publishing panel ---------------------------------------------------------
    publishing: list[ft.Control] = [
        title(t("admin.news.settings"), size=15),
        ft.RadioGroup(
            value=status,
            on_change=lambda e: set_status(e.control.value or "draft"),
            content=ft.Column(
                [ft.Radio(value=s, label=status_label(s)) for s in ("draft", "scheduled", "published")],
                spacing=0,
                tight=True,
            ),
        ),
    ]
    if status == "scheduled":
        publishing.append(
            text_field(t("admin.news.publish_at"), publish_text, edit(set_publish_text, "publish_at"),
                       error=field_error(errors, "publish_at"), hint=t("admin.news.publish_at_hint"),
                       prefix_icon=ft.Icons.SCHEDULE)
        )
    publishing.append(
        ft.Switch(label=t("admin.news.featured"), value=featured, on_change=lambda e: set_featured(bool(e.control.value)))
    )
    if data is not None:
        chips: list[ft.Control] = [status_chip(t("admin.news.live"), "success") if data.is_live else status_chip(t("admin.news.not_live"))]
        if data.status == "scheduled" and data.publish_at and not data.is_live:
            chips.append(status_chip(t("admin.news.scheduled_for", date=format_datetime(data.publish_at)), "warning"))
        publishing.append(ft.Row(chips, wrap=True, spacing=6, run_spacing=4))
    publishing.append(primary_button(t("admin.news.save"), save, icon=ft.Icons.SAVE_OUTLINED, disabled=busy))
    if data is not None and data.is_live:
        publishing.append(secondary_button(t("admin.news.open_public"), lambda _: app.navigate(R.news_item(data.slug)),
                                           icon=ft.Icons.OPEN_IN_NEW))
    if data is not None:
        publishing.append(ghost_button(t("action.delete"), delete, icon=ft.Icons.DELETE_OUTLINE, style=ft.ButtonStyle(color=ft.Colors.ERROR)))

    # --- images panels ------------------------------------------------------------
    hint = muted(t("admin.news.images_hint", max=app.services.settings.max_upload_mb), size=12.5)
    if data is None:
        cover_panel = panel([title(t("admin.news.cover"), size=15), muted(t("admin.news.save_first"), size=13.5)])
        gallery_panel = panel([title(t("admin.news.gallery"), size=15), muted(t("admin.news.save_first"), size=13.5)])
    else:
        cover_controls: list[ft.Control] = [title(t("admin.news.cover"), size=15)]
        if data.cover_image:
            cover_controls.append(thumbnail(data.cover_image, play_icon=False, radius=Radius.SM))
        buttons = [secondary_button(t("admin.news.cover_replace") if data.cover_image else t("admin.news.cover_add"),
                                    lambda _: app.page.run_task(upload, "cover"), icon=ft.Icons.IMAGE_OUTLINED, disabled=uploading)]
        if data.cover_image:
            buttons.append(ghost_button(t("admin.news.cover_remove"), remove_cover, icon=ft.Icons.DELETE_OUTLINE, disabled=uploading))
        cover_controls += [ft.Row(buttons, wrap=True, spacing=Space.XS), hint]
        cover_panel = panel(cover_controls)

        gallery_controls: list[ft.Control] = [
            ft.Row(
                [title(f"{t('admin.news.gallery')} ({len(data.images)}/{MAX_GALLERY_IMAGES})", size=15, expand=True),
                 secondary_button(t("admin.news.gallery_add"), lambda _: app.page.run_task(upload, "gallery"),
                                  icon=ft.Icons.ADD_PHOTO_ALTERNATE_OUTLINED,
                                  disabled=uploading or len(data.images) >= MAX_GALLERY_IMAGES)],
                vertical_alignment=ft.CrossAxisAlignment.CENTER,
            )
        ]
        if uploading:
            gallery_controls.append(ft.Row([ft.ProgressRing(width=16, height=16, stroke_width=2), muted(t("admin.news.uploading"), size=13)]))
        if data.images:
            gallery_controls += [ImageRow(app, image, i, len(data.images), set_data) for i, image in enumerate(data.images)]
        else:
            gallery_controls.append(muted(t("admin.news.gallery_empty"), size=13.5))
        gallery_controls.append(hint)
        gallery_panel = panel(gallery_controls)

    return ft.Column(
        [
            ft.TextButton(content=ft.Row([ft.Icon(ft.Icons.ARROW_BACK, size=18), ft.Text(t("admin.news.back"))], spacing=6, tight=True),
                          on_click=lambda _: app.navigate(R.ADMIN_NEWS)),
            page_header(t("admin.news.edit") if data else t("admin.news.new")),
            ft.ResponsiveRow(
                [
                    ft.Container(ft.Column([writing, gallery_panel], spacing=Space.LG, tight=True), col={"xs": 12, "lg": 8}),
                    ft.Container(ft.Column([panel(publishing), cover_panel], spacing=Space.LG, tight=True), col={"xs": 12, "lg": 4}),
                ],
                spacing=Space.LG,
                run_spacing=Space.LG,
            ),
        ],
        spacing=Space.MD,
    )


@ft.component
def AdminNewsEditPage() -> ft.Control:
    app = use_app()
    raw_id = ft.use_route_params().get("news_id", NEW)
    user_id = app.state.user.id if app.state.user else 0
    try:
        news_id: int | None = None if raw_id == NEW else int(raw_id)
    except ValueError:
        news_id = -1

    def load() -> NewsEditData | None:
        if news_id is None:
            return None
        if news_id < 0:
            raise NotFoundError("news.not_found")
        return app.services.news.get_for_edit(user_id, news_id)

    result = use_async(app, load, deps=[news_id, user_id])
    if news_id is None:
        # A key per article so the "new" form never keeps the state of the last edited one.
        return NewsEditor(None, key="new")
    if isinstance(result.error, NotFoundError):
        return empty_state(t("news.not_found"), None, icon=ft.Icons.ARTICLE_OUTLINED,
                           action_label=t("admin.news.back"), on_action=lambda _: app.navigate(R.ADMIN_NEWS))
    if result.error is not None:
        return error_state(on_retry=lambda _: result.reload())
    if result.data is None or result.data.id != news_id:
        return loading_state()
    return NewsEditor(result.data, key=f"news-{result.data.id}")


__all__ = ["AdminNewsEditPage", "AdminNewsPage"]
