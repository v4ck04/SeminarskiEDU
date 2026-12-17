"""Messaging between registered users and administrators.

The same conversation list and thread components serve `/poruke` (a user
and the team) and `/admin/poruke` (administrators). An open thread checks for
new messages every few seconds, so both sides see replies without reloading.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable

import flet as ft

from core.exceptions import AppError, ValidationError
from i18n import format_datetime, format_relative, t
from pages.auth import field_error
from services.dto import ConversationDetail, ConversationSummary, MessageItem
from services.message_service import BODY_MAX, SUBJECT_MAX, SUBJECT_MIN
from state.context import AppContext, use_app
from state.hooks import use_async, use_query_params
from ui.components import (
    content_width,
    count_badge,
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
    status_chip,
    text_field,
    title,
)
from ui.navigation.routes import R
from ui.theme import Radius, Space

THREAD_POLL_SECONDS = 6
LIST_WIDTH = 360


def _route(admin: bool, conversation_id: int | None = None) -> str:
    if conversation_id is None:
        return R.ADMIN_MESSAGES if admin else R.MESSAGES
    return R.admin_conversation(conversation_id) if admin else R.conversation(conversation_id)


# --- list -------------------------------------------------------------------------------
def conversation_item(c: ConversationSummary, selected: bool, admin: bool, on_click: Callable) -> ft.Container:
    top: list[ft.Control] = [
        ft.Text(c.subject, size=14.5, weight=ft.FontWeight.W_700 if c.unread else ft.FontWeight.W_600, max_lines=1,
                overflow=ft.TextOverflow.ELLIPSIS, expand=True),
        muted(format_relative(c.last_message_at), size=11.5),
    ]
    bottom: list[ft.Control] = [muted(c.preview, size=13, max_lines=1, overflow=ft.TextOverflow.ELLIPSIS, expand=True)]
    if c.unread:
        bottom.append(count_badge(c.unread))
    lines: list[ft.Control] = []
    if admin:
        lines.append(ft.Text(c.user_name, size=12.5, color=ft.Colors.PRIMARY, weight=ft.FontWeight.W_600))
    lines += [ft.Row(top, spacing=Space.XS), ft.Row(bottom, spacing=Space.XS)]
    if c.status == "archived":
        lines.append(ft.Row([status_chip(t("messages.archived_label"))]))
    return ft.Container(
        on_click=on_click,
        ink=True,
        padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=10),
        border_radius=Radius.SM,
        bgcolor=ft.Colors.SECONDARY_CONTAINER if selected else None,
        content=ft.Column(lines, spacing=3, tight=True),
    )


# --- thread ----------------------------------------------------------------------------
def bubble(app: AppContext, m: MessageItem, admin_view: bool) -> ft.Control:
    team = t("messages.admin_team")
    if m.mine:
        name = t("messages.you")
    elif m.from_user:
        name = m.sender_name
    else:
        name = f"{m.sender_name} · {team}" if m.sender_name and admin_view else (m.sender_name or team)
    status = format_datetime(m.created_at)
    if m.mine and m.read_at:
        status += " · " + t("messages.read")
    body = ft.Container(
        padding=ft.Padding.symmetric(horizontal=14, vertical=10),
        border_radius=ft.BorderRadius.only(top_left=14, top_right=14, bottom_left=4 if not m.mine else 14,
                                           bottom_right=4 if m.mine else 14),
        bgcolor=ft.Colors.PRIMARY_CONTAINER if m.mine else ft.Colors.SURFACE_CONTAINER_HIGH,
        content=ft.Text(m.body, size=14.5, selectable=True,
                        color=ft.Colors.ON_PRIMARY_CONTAINER if m.mine else ft.Colors.ON_SURFACE),
    )
    column = ft.Column(
        [muted(name, size=12, weight=ft.FontWeight.W_600), body, muted(status, size=11)],
        spacing=3,
        tight=True,
        horizontal_alignment=ft.CrossAxisAlignment.END if m.mine else ft.CrossAxisAlignment.START,
    )
    return ft.Row(
        [ft.Container(column, width=min(560, max(260, (app.state.width or 800) * 0.7)))],
        alignment=ft.MainAxisAlignment.END if m.mine else ft.MainAxisAlignment.START,
    )


@ft.component
def ConversationThread(conversation_id: int, admin_view: bool, on_changed: Callable[[], None] | None = None,
                       on_back: Callable | None = None) -> ft.Control:
    app = use_app()
    user_id = app.state.user.id
    detail, set_detail = ft.use_state(None)
    error, set_error = ft.use_state(None)
    draft, set_draft = ft.use_state("")
    draft_error, set_draft_error = ft.use_state(None)
    sending, set_sending = ft.use_state(False)
    last_seen = ft.use_ref(None)

    async def fetch(mark_read: bool = True) -> None:
        try:
            data: ConversationDetail = await app.run(app.services.messages.get_conversation, user_id, conversation_id, mark_read)
        except Exception as exc:  # noqa: BLE001
            set_error(exc)
            return
        marker = (data.messages[-1].id if data.messages else None, sum(1 for m in data.messages if m.read_at), data.summary.status)
        if marker != last_seen.current:
            new_messages = last_seen.current is None or marker[0] != last_seen.current[0]
            last_seen.current = marker
            set_detail(data)
            set_error(None)
            if new_messages:
                await app.refresh_counts()
                if on_changed:
                    on_changed()

    def start_polling():  # noqa: ANN202
        stop = {"flag": False}
        last_seen.current = None

        async def loop() -> None:
            await fetch()
            while not stop["flag"] and not app.closed:
                await asyncio.sleep(THREAD_POLL_SECONDS)
                if not stop["flag"]:
                    await fetch()

        app.page.run_task(loop)

        def cleanup() -> None:
            stop["flag"] = True

        return cleanup

    ft.use_effect(start_polling, [conversation_id])

    async def send(_=None) -> None:
        if sending or not draft.strip():
            return
        set_sending(True)
        try:
            data = await app.run(app.services.messages.send, user_id, conversation_id, draft)
        except ValidationError as exc:
            set_draft_error(field_error(exc.field_errors, "body", max=BODY_MAX) or t(exc.message_key))
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            set_draft("")
            set_draft_error(None)
            last_seen.current = (data.messages[-1].id if data.messages else None, sum(1 for m in data.messages if m.read_at),
                                 data.summary.status)
            set_detail(data)
            await app.refresh_counts()
            if on_changed:
                on_changed()
        finally:
            set_sending(False)

    async def set_archived(archived: bool) -> None:
        try:
            await app.run(app.services.messages.set_archived, user_id, conversation_id, archived)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
            return
        app.toast(t("messages.archived") if archived else t("messages.unarchived"))
        await fetch(mark_read=False)
        if on_changed:
            on_changed()

    if error is not None:
        message = t(error.message_key) if isinstance(error, AppError) else t("errors.generic")
        return empty_state(message, None, icon=ft.Icons.FORUM_OUTLINED)
    if detail is None or detail.summary.id != conversation_id:
        return loading_state()

    summary = detail.summary
    head: list[ft.Control] = []
    if on_back:
        head.append(icon_button(ft.Icons.ARROW_BACK, t("messages.back"), on_back))
    subtitle = f"{summary.user_name} · {detail.user_email}" if admin_view else t("messages.with_team")
    head.append(ft.Column([ft.Text(summary.subject, size=17, weight=ft.FontWeight.W_700, max_lines=2,
                                   overflow=ft.TextOverflow.ELLIPSIS),
                           muted(subtitle, size=12.5, max_lines=1, overflow=ft.TextOverflow.ELLIPSIS)],
                          spacing=2, tight=True, expand=True))
    if summary.status == "archived":
        head.append(status_chip(t("messages.archived_label")))
    if admin_view:
        head.append(
            icon_button(ft.Icons.UNARCHIVE_OUTLINED, t("messages.unarchive"), lambda _: app.page.run_task(set_archived, False))
            if summary.status == "archived"
            else icon_button(ft.Icons.ARCHIVE_OUTLINED, t("messages.archive"), lambda _: app.page.run_task(set_archived, True))
        )
        head.append(icon_button(ft.Icons.PERSON_OUTLINE, t("messages.view_user"),
                                lambda _: app.navigate(R.with_query(R.ADMIN_USERS, q=detail.user_email))))

    messages = ft.ListView([bubble(app, m, admin_view) for m in detail.messages], spacing=Space.MD, expand=True,
                           auto_scroll=True, padding=ft.Padding.symmetric(vertical=Space.MD))
    composer = ft.Row(
        [
            ft.Container(
                text_field("", draft, lambda e: set_draft(e.control.value or ""), error=draft_error,
                           hint=t("messages.reply_placeholder"), multiline=True, min_lines=1, max_length=BODY_MAX,
                           shift_enter=True, on_submit=send),
                expand=True,
            ),
            ft.IconButton(ft.Icons.SEND_ROUNDED, tooltip=t("messages.send"), on_click=send, disabled=sending or not draft.strip(),
                          icon_color=ft.Colors.PRIMARY),
        ],
        vertical_alignment=ft.CrossAxisAlignment.END,
    )
    return ft.Column(
        [
            ft.Row(head, vertical_alignment=ft.CrossAxisAlignment.CENTER, spacing=Space.XS),
            ft.Divider(height=1),
            messages,
            muted(t("messages.enter_hint"), size=11.5),
            composer,
        ],
        spacing=Space.XS,
        expand=True,
    )


# --- new conversation dialog ------------------------------------------------------------
def open_new_conversation(app: AppContext, on_created: Callable[[int], None], target_user_id: int | None = None,
                          target_name: str | None = None) -> None:
    @ft.component
    def Form() -> ft.Control:
        subject, set_subject = ft.use_state("")
        body, set_body = ft.use_state("")
        errors, set_errors = ft.use_state({})
        busy, set_busy = ft.use_state(False)

        async def submit(_=None) -> None:
            if busy:
                return
            set_busy(True)
            try:
                conv_id = await app.run(app.services.messages.start_conversation, app.state.user.id, subject, body, target_user_id)
            except ValidationError as exc:
                if exc.field_errors:
                    set_errors(exc.field_errors)
                else:
                    app.toast_error(exc)
                set_busy(False)
                return
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
                set_busy(False)
                return
            app.close_dialog()
            app.toast(t("messages.sent"))
            on_created(conv_id)

        return ft.Container(
            width=480,
            content=ft.Column(
                [
                    title(t("messages.new_to", name=target_name) if target_name else t("messages.new"), size=18),
                    *([] if target_name else [muted(t("messages.new_hint"), size=13.5)]),
                    text_field(t("messages.subject"), subject, lambda e: set_subject(e.control.value or ""), max_length=SUBJECT_MAX,
                               error=field_error(errors, "subject", min=SUBJECT_MIN, max=SUBJECT_MAX), autofocus=True),
                    text_field(t("messages.body"), body, lambda e: set_body(e.control.value or ""), multiline=True, min_lines=5,
                               max_length=BODY_MAX, error=field_error(errors, "body", min=1, max=BODY_MAX),
                               hint=t("messages.placeholder")),
                    ft.Row([ghost_button(t("action.cancel"), lambda _: app.close_dialog()),
                            primary_button(t("messages.send"), submit, icon=ft.Icons.SEND_OUTLINED, disabled=busy)],
                           alignment=ft.MainAxisAlignment.END),
                ],
                spacing=Space.SM,
                tight=True,
                horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
            ),
        )

    app.show_dialog(lambda: ft.AlertDialog(content=ft.Container(content=Form()), content_padding=Space.LG))


# --- pages ---------------------------------------------------------------------------------
def _two_pane(app: AppContext, list_column: ft.Control, thread: ft.Control | None, selected: bool, admin: bool) -> ft.Control:
    """Side-by-side on wide screens; list or thread alone on phones."""
    height = max(460, (app.page.height or 800) - (190 if admin else 230))
    pane = dict(bgcolor=ft.Colors.SURFACE_CONTAINER_LOW, border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
                border_radius=Radius.MD, padding=Space.SM)
    placeholder = empty_state(t("messages.select_conversation"), None, icon=ft.Icons.FORUM_OUTLINED)
    if app.state.is_compact:
        return ft.Container(height=height, content=thread if selected else list_column, **pane)
    return ft.Row(
        [
            ft.Container(list_column, width=LIST_WIDTH, height=height, **pane),
            ft.Container(thread or placeholder, expand=True, height=height,
                         **{**pane, "padding": ft.Padding.symmetric(horizontal=Space.MD, vertical=Space.SM)}),
        ],
        spacing=Space.MD,
        vertical_alignment=ft.CrossAxisAlignment.START,
    )


def _conversation_id() -> int | None:
    raw = ft.use_route_params().get("conversation_id")
    try:
        return int(raw) if raw else None
    except ValueError:
        return -1


@ft.component
def MessagesPage() -> ft.Control:
    app = use_app()
    user = app.state.user
    conversation_id = _conversation_id()
    version, set_version = ft.use_state(0)
    result = use_async(app, app.services.messages.my_conversations, user.id, deps=[user.id, version])

    def new(_=None) -> None:
        open_new_conversation(app, lambda cid: (set_version(version + 1), app.navigate(R.conversation(cid))))

    items = result.data or []
    if result.error is not None:
        listing: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif result.data is None:
        listing = loading_state()
    elif not items:
        listing = empty_state(t("messages.empty"), t("messages.empty_hint"), icon=ft.Icons.CHAT_BUBBLE_OUTLINE,
                              action_label=t("messages.new"), on_action=new)
    else:
        listing = ft.ListView(
            [conversation_item(c, c.id == conversation_id, False, lambda _, c=c: app.navigate(R.conversation(c.id))) for c in items],
            spacing=2, expand=True,
        )
    thread = (
        ConversationThread(conversation_id, False, on_changed=lambda: set_version(version + 1),
                           on_back=(lambda _: app.navigate(R.MESSAGES)) if app.state.is_compact else None)
        if conversation_id is not None else None
    )
    header = ft.Row(
        [ft.Container(page_header(t("messages.title"), t("messages.subtitle")), expand=True),
         primary_button(t("messages.new"), new, icon=ft.Icons.EDIT_OUTLINED)],
        vertical_alignment=ft.CrossAxisAlignment.END,
    )
    return content_width(ft.Column([header, _two_pane(app, listing, thread, conversation_id is not None, False)],
                                   spacing=Space.LG))


@ft.component
def AdminMessagesPage() -> ft.Control:
    app = use_app()
    user = app.state.user
    conversation_id = _conversation_id()
    params = use_query_params()
    status = params.get("filter", "open")
    query = params.get("q", "")
    try:
        page_number = max(1, int(params.get("strana", "1")))
    except ValueError:
        page_number = 1
    version, set_version = ft.use_state(0)
    draft, set_draft = ft.use_state(query)
    result = use_async(app, app.services.messages.admin_conversations, user.id, status, query, page_number,
                       deps=[user.id, status, query, page_number, version])

    def go(conv: int | None = conversation_id, flt: str = status, q: str = query, page: int = 1) -> None:
        app.navigate(R.with_query(_route(True, conv), filter="" if flt == "open" else flt, q=q, strana=page))

    filters = ft.Row(
        [
            ft.Chip(label=ft.Text(t(f"admin.messages.filter_{value}")), selected=status == value, show_checkmark=False,
                    on_select=lambda _, v=value: go(flt=v))
            for value in ("open", "unread", "archived", "all")
        ],
        spacing=Space.XS,
        wrap=True,
    )
    search = search_field(draft, lambda e: set_draft(e.control.value or ""), t("admin.messages.search"),
                          on_submit=lambda e: go(q=e.control.value or ""))
    data = result.data
    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif data is None:
        body = loading_state()
    elif data.total == 0:
        body = empty_state(t("admin.messages.empty"), None, icon=ft.Icons.MARK_CHAT_READ_OUTLINED)
    else:
        body = ft.ListView(
            [conversation_item(c, c.id == conversation_id, True, lambda _, c=c: go(conv=c.id, page=data.page))
             for c in data.items]
            + ([paginator(data.page, data.pages, lambda p: go(page=p))] if data.pages > 1 else []),
            spacing=2, expand=True,
        )
    listing = ft.Column([search, filters, body], spacing=Space.SM, expand=True)
    thread = (
        ConversationThread(conversation_id, True, on_changed=lambda: set_version(version + 1),
                           on_back=(lambda _: go(conv=None)) if app.state.is_compact else None)
        if conversation_id is not None else None
    )
    return ft.Column(
        [page_header(t("admin.messages.title"), t("admin.messages.subtitle")),
         _two_pane(app, listing, thread, conversation_id is not None, True)],
        spacing=Space.LG,
    )


__all__ = ["AdminMessagesPage", "ConversationThread", "MessagesPage", "open_new_conversation"]
