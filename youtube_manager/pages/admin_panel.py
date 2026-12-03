"""Administrator dashboard, user management, contact requests and the YouTube channel connection."""

from __future__ import annotations

from urllib.parse import quote

import flet as ft

from i18n import format_compact_number, format_date, format_datetime, format_number, format_relative, t, tp
from pages.admin_videos import run_sync
from pages.messages import open_new_conversation
from pages.profile import panel
from services.admin_service import CONTACT_FILTERS, USER_FILTERS
from services.dto import ActivityItem, AdminUserRow, ContactRow, DashboardData, initials_for
from state.context import AppContext, use_app
from state.hooks import use_async, use_query_params
from ui.components import (
    avatar,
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
    title,
)
from ui.navigation.routes import R
from ui.theme import Radius, Space

ACTIVITY_ICONS = {
    "user": ft.Icons.PERSON_OUTLINE,
    "news": ft.Icons.ARTICLE_OUTLINED,
    "video": ft.Icons.SMART_DISPLAY_OUTLINED,
    "youtube": ft.Icons.SYNC,
    "message": ft.Icons.CHAT_BUBBLE_OUTLINE,
    "contact": ft.Icons.MAIL_OUTLINE,
    "category": ft.Icons.LABEL_OUTLINE,
}
KNOWN_ACTIVITY = {
    "user.registered", "user.role_changed", "user.activated", "user.deactivated", "user.deleted",
    "news.created", "news.updated", "news.published", "news.scheduled", "news.deleted",
    "video.created", "video.updated", "video.deleted", "category.saved", "category.deleted",
    "youtube.synced", "youtube.connected", "youtube.disconnected",
    "message.started", "message.replied", "contact.received", "contact.answered",
}


def _page(params: dict[str, str]) -> int:
    try:
        return max(1, int(params.get("strana", "1")))
    except ValueError:
        return 1


def _filter_chips(options: list[tuple[str, str]], current: str, on_pick) -> ft.Row:  # noqa: ANN001
    return ft.Row(
        [ft.Chip(label=ft.Text(label), selected=current == value, show_checkmark=False, on_select=lambda _, v=value: on_pick(v))
         for value, label in options],
        spacing=Space.XS,
        wrap=True,
    )


def _card(content: ft.Control, **kwargs) -> ft.Container:  # noqa: ANN003
    kwargs.setdefault("padding", Space.MD)
    return ft.Container(
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        border_radius=Radius.MD,
        content=content,
        **kwargs,
    )


# --- dashboard ------------------------------------------------------------------------------
def stat_card(icon: ft.IconData, value: int, label: str, note: str | None, on_click, highlight: bool = False) -> ft.Container:  # noqa: ANN001
    return _card(
        ft.Column(
            [
                ft.Row([ft.Icon(icon, color=ft.Colors.PRIMARY, size=22),
                        *([status_chip(note, "success")] if note else [])],
                       alignment=ft.MainAxisAlignment.SPACE_BETWEEN),
                ft.Text(format_number(value), size=28, weight=ft.FontWeight.W_700,
                        color=ft.Colors.PRIMARY if highlight and value else None),
                muted(label, size=13),
            ],
            spacing=4,
            tight=True,
        ),
        col={"xs": 15, "md": 10, "xl": 6},
        on_click=on_click,
        ink=True,
    )


def activity_row(item: ActivityItem) -> ft.Control:
    prefix = item.action.split(".")[0]
    label = t(f"activity.{item.action}") if item.action in KNOWN_ACTIVITY else item.action
    detail = " · ".join(x for x in (item.summary, item.actor_name) if x)
    return ft.Row(
        [
            ft.Container(ft.Icon(ACTIVITY_ICONS.get(prefix, ft.Icons.CIRCLE_OUTLINED), size=18, color=ft.Colors.PRIMARY),
                         width=34, height=34, border_radius=Radius.PILL, bgcolor=ft.Colors.PRIMARY_CONTAINER,
                         alignment=ft.Alignment.CENTER),
            ft.Column([ft.Text(label, size=14, weight=ft.FontWeight.W_600),
                       *([muted(detail, size=12.5, max_lines=1, overflow=ft.TextOverflow.ELLIPSIS)] if detail else [])],
                      spacing=1, tight=True, expand=True),
            muted(format_relative(item.created_at), size=12),
        ],
        spacing=Space.SM,
        vertical_alignment=ft.CrossAxisAlignment.CENTER,
    )


@ft.component
def AdminDashboardPage() -> ft.Control:
    app = use_app()
    user = app.state.user
    result = use_async(app, app.services.admin.dashboard, user.id, deps=[user.id])
    data: DashboardData | None = result.data
    if result.error is not None:
        return error_state(on_retry=lambda _: result.reload())
    if data is None:
        return loading_state()
    stats = ft.ResponsiveRow(
        [
            stat_card(ft.Icons.GROUP_OUTLINED, data.users, t("admin.dashboard.users"),
                      t("admin.dashboard.this_week", count=data.users_week) if data.users_week else None,
                      lambda _: app.navigate(R.ADMIN_USERS)),
            stat_card(ft.Icons.SMART_DISPLAY_OUTLINED, data.videos, t("admin.dashboard.videos"), None,
                      lambda _: app.navigate(R.ADMIN_VIDEOS)),
            stat_card(ft.Icons.ARTICLE_OUTLINED, data.news, t("admin.dashboard.news"), None, lambda _: app.navigate(R.ADMIN_NEWS)),
            stat_card(ft.Icons.MARK_CHAT_UNREAD_OUTLINED, data.unread_messages, t("admin.dashboard.unread"), None,
                      lambda _: app.navigate(R.with_query(R.ADMIN_MESSAGES, filter="unread")), highlight=True),
            stat_card(ft.Icons.MAIL_OUTLINE, data.new_contacts, t("admin.dashboard.new_contacts"), None,
                      lambda _: app.navigate(R.with_query(R.ADMIN_CONTACTS, status="new")), highlight=True),
        ],
        columns=30,
        spacing=Space.MD,
        run_spacing=Space.MD,
    )
    quick = _card(
        ft.Column(
            [
                title(t("admin.dashboard.quick_actions"), size=15),
                primary_button(t("admin.news.new"), lambda _: app.navigate(R.ADMIN_NEWS_NEW), icon=ft.Icons.POST_ADD),
                secondary_button(t("admin.videos.add"), lambda _: app.navigate(R.ADMIN_VIDEO_NEW), icon=ft.Icons.ADD_TO_QUEUE),
                secondary_button(t("admin.dashboard.answer_messages"), lambda _: app.navigate(R.ADMIN_MESSAGES),
                                 icon=ft.Icons.FORUM_OUTLINED),
                secondary_button(t("admin.videos.sync"), lambda _: app.page.run_task(run_sync, app, result.reload), icon=ft.Icons.SYNC)
                if data.channel.connected or app.services.youtube.is_configured() else ft.Container(),
            ],
            spacing=Space.SM,
            tight=True,
            horizontal_alignment=ft.CrossAxisAlignment.STRETCH,
        )
    )
    channel = data.channel
    channel_lines: list[ft.Control] = [title(t("admin.youtube.title"), size=15)]
    if channel.connected:
        channel_lines += [
            ft.Text(channel.title or "", size=16, weight=ft.FontWeight.W_600),
            muted(" · ".join(x for x in (
                tp("admin.youtube.subscribers", channel.subscriber_count) if channel.subscriber_count is not None else None,
                tp("lists.video_count", channel.video_count),
            ) if x), size=13),
            muted(t("admin.youtube.last_sync", date=format_datetime(channel.last_sync_at)) if channel.last_sync_at
                  else t("admin.youtube.never_synced"), size=12.5),
        ]
    else:
        channel_lines.append(muted(t("admin.youtube.not_connected"), size=13))
    channel_lines.append(ghost_button(t("admin.youtube.manage"), lambda _: app.navigate(R.ADMIN_YOUTUBE), icon=ft.Icons.CHEVRON_RIGHT))
    activity_items = [activity_row(a) for a in data.activity]
    activity = _card(
        ft.Column(
            [title(t("admin.dashboard.recent_activity"), size=15),
             *(activity_items or [muted(t("admin.dashboard.no_activity"), size=13.5)])],
            spacing=Space.SM,
            tight=True,
        )
    )
    return ft.Column(
        [
            page_header(t("admin.dashboard.title"), t("admin.dashboard.greeting", name=user.full_name.split(" ")[0])),
            stats,
            ft.ResponsiveRow(
                [
                    ft.Container(activity, col={"xs": 12, "lg": 8}),
                    ft.Container(ft.Column([quick, _card(ft.Column(channel_lines, spacing=6, tight=True))], spacing=Space.MD,
                                           tight=True), col={"xs": 12, "lg": 4}),
                ],
                spacing=Space.LG,
                run_spacing=Space.LG,
            ),
        ],
        spacing=Space.LG,
    )


# --- users ------------------------------------------------------------------------------------
def user_row(app: AppContext, row: AdminUserRow, act) -> ft.Container:  # noqa: ANN001
    is_self = app.state.user and row.id == app.state.user.id
    chips: list[ft.Control] = [status_chip(t(f"admin.users.role.{row.role}"), "success" if row.role == "admin" else "neutral")]
    if not row.is_active:
        chips.append(status_chip(t("admin.users.inactive"), "danger"))
    if row.google_linked:
        chips.append(status_chip("Google"))
    if is_self:
        chips.append(status_chip(t("admin.users.you"), "warning"))
    last = format_relative(row.last_login_at) if row.last_login_at else t("admin.users.never")
    meta = f"{t('admin.users.joined', date=format_date(row.created_at))} · {t('admin.users.last_login')}: {last}"
    menu_items: list[ft.PopupMenuItem] = []
    if not is_self:
        menu_items += [
            ft.PopupMenuItem(content=t("admin.users.send_message"), icon=ft.Icons.CHAT_BUBBLE_OUTLINE, on_click=lambda _: act("message", row)),
            ft.PopupMenuItem(content=t("admin.users.make_user") if row.role == "admin" else t("admin.users.make_admin"),
                             icon=ft.Icons.ADMIN_PANEL_SETTINGS_OUTLINED, on_click=lambda _: act("role", row)),
            ft.PopupMenuItem(content=t("admin.users.deactivate") if row.is_active else t("admin.users.activate"),
                             icon=ft.Icons.BLOCK if row.is_active else ft.Icons.CHECK_CIRCLE_OUTLINE, on_click=lambda _: act("active", row)),
            ft.PopupMenuItem(content=t("admin.users.delete"), icon=ft.Icons.DELETE_OUTLINE, on_click=lambda _: act("delete", row)),
        ]
    return _card(
        ft.Row(
            [
                avatar(initials_for(row.full_name, row.email), None, radius=20),
                ft.Column(
                    [
                        ft.Text(row.full_name, size=15, weight=ft.FontWeight.W_600, max_lines=1, overflow=ft.TextOverflow.ELLIPSIS),
                        muted(row.email, size=13, max_lines=1, overflow=ft.TextOverflow.ELLIPSIS, selectable=True),
                        ft.Row(chips, spacing=6, wrap=True, run_spacing=4),
                        muted(meta, size=12),
                    ],
                    spacing=4,
                    tight=True,
                    expand=True,
                ),
                ft.PopupMenuButton(items=menu_items, icon=ft.Icons.MORE_VERT, tooltip=t("admin.users.actions"))
                if menu_items else ft.Container(width=40),
            ],
            spacing=Space.SM,
            vertical_alignment=ft.CrossAxisAlignment.START,
        ),
        padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=Space.SM),
    )


@ft.component
def AdminUsersPage() -> ft.Control:
    app = use_app()
    admin_id = app.state.user.id
    params = use_query_params()
    query = params.get("q", "")
    role = params.get("uloga", "all")
    if role not in USER_FILTERS:
        role = "all"
    page_number = _page(params)
    draft, set_draft = ft.use_state(query)
    ft.use_effect(lambda: set_draft(query), [query])
    result = use_async(app, app.services.admin.users, admin_id, query, role, page_number, deps=[admin_id, query, role, page_number])

    def go(q: str = query, r: str = role, page: int = 1) -> None:
        app.navigate(R.with_query(R.ADMIN_USERS, q=q, uloga="" if r == "all" else r, strana=page))

    async def apply(fn, *args, message_key: str = "admin.users.saved") -> None:  # noqa: ANN001, ANN002
        try:
            await app.run(fn, admin_id, *args)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
            return
        app.toast(t(message_key))
        result.reload()

    def act(kind: str, row: AdminUserRow) -> None:
        admin = app.services.admin
        if kind == "message":
            open_new_conversation(app, lambda cid: app.navigate(R.admin_conversation(cid)), target_user_id=row.id,
                                  target_name=row.full_name)
        elif kind == "role":
            new_role = "user" if row.role == "admin" else "admin"
            confirm_dialog(app.page, t(f"admin.users.confirm_role_{new_role}", name=row.full_name), t(f"admin.users.confirm_role_{new_role}_body"),
                           lambda: app.page.run_task(apply, admin.set_role, row.id, new_role), confirm_label=t("action.confirm"), danger=False)
        elif kind == "active":
            if row.is_active:
                confirm_dialog(app.page, t("admin.users.confirm_deactivate", name=row.full_name), t("admin.users.confirm_deactivate_body"),
                               lambda: app.page.run_task(apply, admin.set_active, row.id, False),
                               confirm_label=t("admin.users.deactivate"))
            else:
                app.page.run_task(apply, admin.set_active, row.id, True)
        elif kind == "delete":
            confirm_dialog(app.page, t("admin.users.delete_confirm_title", name=row.full_name), t("admin.users.delete_confirm_body"),
                           lambda: app.page.run_task(apply, admin.delete_user, row.id, message_key="admin.users.deleted"))

    options = [("all", t("admin.users.filter_all")), ("admin", t("admin.users.filter_admins")), ("user", t("admin.users.filter_users")),
               ("inactive", t("admin.users.filter_inactive"))]
    data = result.data
    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif data is None:
        body = loading_state()
    elif data.total == 0:
        body = empty_state(t("search.no_results", query=query) if query else t("admin.users.empty"), None, icon=ft.Icons.PERSON_SEARCH)
    else:
        body = ft.Column(
            [muted(tp("admin.users.count", data.total), size=13.5),
             ft.ResponsiveRow([ft.Container(user_row(app, row, act), col={"xs": 12, "lg": 6}) for row in data.items],
                              spacing=Space.SM, run_spacing=Space.SM),
             paginator(data.page, data.pages, lambda p: go(page=p))],
            spacing=Space.MD,
        )
    return ft.Column(
        [
            page_header(t("admin.users.title"), t("admin.users.subtitle")),
            ft.ResponsiveRow(
                [ft.Container(search_field(draft, lambda e: set_draft(e.control.value or ""), t("admin.users.search"),
                                           on_submit=lambda e: go(q=e.control.value or "")), col={"xs": 12, "md": 6}),
                 ft.Container(_filter_chips(options, role, lambda v: go(r=v)), col={"xs": 12, "md": 6})],
                spacing=Space.SM,
                run_spacing=Space.SM,
                vertical_alignment=ft.CrossAxisAlignment.CENTER,
            ),
            body,
        ],
        spacing=Space.LG,
    )


# --- contact requests ------------------------------------------------------------------------
CONTACT_TONES = {"new": "success", "read": "neutral", "answered": "warning", "archived": "neutral"}


def contact_row(app: AppContext, row: ContactRow, expanded: bool, on_toggle, on_status) -> ft.Container:  # noqa: ANN001
    head = ft.Row(
        [
            ft.Column(
                [
                    ft.Row([ft.Text(row.subject, size=15, weight=ft.FontWeight.W_700 if row.status == "new" else ft.FontWeight.W_600,
                                    max_lines=1, overflow=ft.TextOverflow.ELLIPSIS, expand=True),
                            status_chip(t(f"admin.contacts.status.{row.status}"), CONTACT_TONES.get(row.status, "neutral"))],
                           spacing=Space.SM),
                    muted(f"{row.name} · {row.email} · {format_relative(row.created_at)}", size=12.5, max_lines=1,
                          overflow=ft.TextOverflow.ELLIPSIS),
                ],
                spacing=4,
                tight=True,
                expand=True,
            ),
            ft.Icon(ft.Icons.EXPAND_LESS if expanded else ft.Icons.EXPAND_MORE, color=ft.Colors.ON_SURFACE_VARIANT),
        ],
        vertical_alignment=ft.CrossAxisAlignment.CENTER,
    )
    controls: list[ft.Control] = [ft.Container(head, on_click=lambda _: on_toggle(row), ink=True, border_radius=Radius.SM)]
    if expanded:
        mailto = f"mailto:{row.email}?subject={quote('Re: ' + row.subject)}"
        buttons: list[ft.Control] = [
            primary_button(t("admin.contacts.reply_email"), lambda _: app.page.run_task(app.open_url, mailto), icon=ft.Icons.REPLY),
        ]
        if row.user_id:
            buttons.append(secondary_button(
                t("admin.users.send_message"),
                lambda _: open_new_conversation(app, lambda cid: app.navigate(R.admin_conversation(cid)), target_user_id=row.user_id,
                                                target_name=row.name), icon=ft.Icons.CHAT_BUBBLE_OUTLINE))
        if row.status != "answered":
            buttons.append(secondary_button(t("admin.contacts.mark_answered"), lambda _: on_status(row, "answered"),
                                            icon=ft.Icons.DONE_ALL))
        buttons.append(
            ghost_button(t("admin.contacts.unarchive"), lambda _: on_status(row, "read"), icon=ft.Icons.UNARCHIVE_OUTLINED)
            if row.status == "archived"
            else ghost_button(t("admin.contacts.archive"), lambda _: on_status(row, "archived"), icon=ft.Icons.ARCHIVE_OUTLINED)
        )
        controls += [
            ft.Container(ft.Text(row.message, size=14.5, selectable=True), padding=ft.Padding.symmetric(vertical=Space.SM)),
            *([muted(t("admin.contacts.handled_by", name=row.handled_by), size=12)] if row.handled_by else []),
            ft.Row(buttons, wrap=True, spacing=Space.XS, run_spacing=Space.XS),
        ]
    return _card(ft.Column(controls, spacing=Space.XS, tight=True), padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=Space.SM))


@ft.component
def AdminContactsPage() -> ft.Control:
    app = use_app()
    admin_id = app.state.user.id
    params = use_query_params()
    status = params.get("status", "open")
    if status not in CONTACT_FILTERS:
        status = "open"
    query = params.get("q", "")
    page_number = _page(params)
    draft, set_draft = ft.use_state(query)
    expanded, set_expanded = ft.use_state(None)
    result = use_async(app, app.services.admin.contacts, admin_id, status, query, page_number,
                       deps=[admin_id, status, query, page_number])

    def go(st: str = status, q: str = query, page: int = 1) -> None:
        app.navigate(R.with_query(R.ADMIN_CONTACTS, status="" if st == "open" else st, q=q, strana=page))

    async def toggle(row: ContactRow) -> None:
        if expanded == row.id:
            set_expanded(None)
            return
        set_expanded(row.id)
        if row.status == "new":
            try:
                await app.run(app.services.admin.open_contact, admin_id, row.id)
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
            await app.refresh_counts()
            result.reload()

    async def set_status(row: ContactRow, value: str) -> None:
        try:
            await app.run(app.services.admin.set_contact_status, admin_id, row.id, value)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
            return
        app.toast(t(f"admin.contacts.updated.{value}"))
        await app.refresh_counts()
        result.reload()

    options = [(v, t(f"admin.contacts.filter.{v}")) for v in CONTACT_FILTERS]
    data = result.data
    if result.error is not None:
        body: ft.Control = error_state(on_retry=lambda _: result.reload())
    elif data is None:
        body = loading_state()
    elif data.total == 0:
        body = empty_state(t("admin.contacts.empty"), None, icon=ft.Icons.MARK_EMAIL_READ_OUTLINED)
    else:
        body = ft.Column(
            [contact_row(app, row, expanded == row.id, lambda r: app.page.run_task(toggle, r),
                         lambda r, v: app.page.run_task(set_status, r, v)) for row in data.items]
            + [paginator(data.page, data.pages, lambda p: go(page=p))],
            spacing=Space.SM,
        )
    return ft.Column(
        [
            page_header(t("admin.contacts.title"), t("admin.contacts.subtitle")),
            ft.ResponsiveRow(
                [ft.Container(search_field(draft, lambda e: set_draft(e.control.value or ""), t("admin.contacts.search"),
                                           on_submit=lambda e: go(q=e.control.value or "")), col={"xs": 12, "xl": 6}),
                 ft.Container(_filter_chips(options, status, lambda v: go(st=v)), col={"xs": 12})],
                spacing=Space.SM,
                run_spacing=Space.SM,
                vertical_alignment=ft.CrossAxisAlignment.CENTER,
            ),
            body,
        ],
        spacing=Space.LG,
    )


# --- YouTube ------------------------------------------------------------------------------------
YOUTUBE_SCOPE = "https://www.googleapis.com/auth/youtube.readonly"


async def start_youtube_connect(app: AppContext) -> None:
    """Google consent for read-only YouTube access; `app.on_login` stores the refresh token."""
    from flet.auth.oauth_provider import OAuthProvider

    google = app.services.settings.google
    provider = OAuthProvider(
        client_id=google.client_id or "",
        client_secret=google.client_secret or "",
        authorization_endpoint="https://accounts.google.com/o/oauth2/auth",
        token_endpoint="https://oauth2.googleapis.com/token",
        redirect_url=google.redirect_url,
        scopes=[YOUTUBE_SCOPE],
        authorization_params={"access_type": "offline", "prompt": "consent", "include_granted_scopes": "true"},
    )
    app.oauth_purpose = "youtube"
    try:
        await app.page.login(provider, fetch_user=False)
    except Exception as exc:  # noqa: BLE001
        app.oauth_purpose = None
        app.toast_error(exc)


def _check(ok: bool, label: str) -> ft.Row:
    return ft.Row([ft.Icon(ft.Icons.CHECK_CIRCLE if ok else ft.Icons.RADIO_BUTTON_UNCHECKED, size=18,
                           color=ft.Colors.PRIMARY if ok else ft.Colors.ON_SURFACE_VARIANT),
                   ft.Text(label, size=14, expand=True)], spacing=Space.SM)


@ft.component
def AdminYoutubePage() -> ft.Control:
    app = use_app()
    admin_id = app.state.user.id
    result = use_async(app, app.services.youtube.status, admin_id, deps=[admin_id])
    status = result.data
    if result.error is not None:
        return error_state(on_retry=lambda _: result.reload())
    if status is None:
        return loading_state()
    channel = status.channel

    def disconnect(_=None) -> None:
        async def run() -> None:
            try:
                await app.run(app.services.youtube.disconnect, admin_id)
            except Exception as exc:  # noqa: BLE001
                app.toast_error(exc)
                return
            app.toast(t("admin.youtube.disconnected"))
            result.reload()

        confirm_dialog(app.page, t("admin.youtube.disconnect_confirm_title"), t("admin.youtube.disconnect_confirm_body"),
                       lambda: app.page.run_task(run), confirm_label=t("admin.youtube.disconnect"))

    head: list[ft.Control] = []
    if channel.connected:
        head = [
            ft.Row(
                [
                    avatar(initials_for(channel.title or "YT", None), channel.thumbnail_url, radius=30),
                    ft.Column(
                        [ft.Text(channel.title or "", size=20, weight=ft.FontWeight.W_700),
                         muted(" · ".join(x for x in (
                             tp("admin.youtube.subscribers", channel.subscriber_count) if channel.subscriber_count is not None else None,
                             tp("lists.video_count", channel.video_count),
                             t("about.stats_views") + ": " + format_compact_number(channel.total_views),
                         ) if x), size=13)],
                        spacing=2, tight=True, expand=True,
                    ),
                ],
                spacing=Space.MD,
            ),
            muted(t("admin.youtube.last_sync", date=format_datetime(channel.last_sync_at)) if channel.last_sync_at
                  else t("admin.youtube.never_synced"), size=13),
        ]
    else:
        head = [muted(t("admin.youtube.not_connected"), size=14)]
    buttons: list[ft.Control] = []
    if status.configured:
        buttons.append(primary_button(t("admin.videos.sync"), lambda _: app.page.run_task(run_sync, app, result.reload), icon=ft.Icons.SYNC))
    if status.google_enabled:
        buttons.append(secondary_button(t("admin.youtube.reconnect") if status.oauth_connected else t("admin.youtube.connect"),
                                        lambda _: app.page.run_task(start_youtube_connect, app), icon=ft.Icons.LINK))
    if status.oauth_connected:
        buttons.append(ghost_button(t("admin.youtube.disconnect"), disconnect, icon=ft.Icons.LINK_OFF))
    if channel.url:
        buttons.append(ghost_button(t("admin.youtube.open_channel"), lambda _: app.page.run_task(app.open_url, channel.url),
                                    icon=ft.Icons.OPEN_IN_NEW))
    setup = panel(
        [
            title(t("admin.youtube.setup"), size=15),
            _check(status.oauth_connected, t("admin.youtube.check_oauth")),
            _check(status.api_key_configured, t("admin.youtube.check_api_key")),
            _check(status.google_enabled, t("admin.youtube.check_google")),
            muted(t("admin.youtube.how_it_works", hours=status.sync_hours), size=13),
        ]
    )
    return ft.Column(
        [
            page_header(t("admin.youtube.title"), t("admin.youtube.subtitle")),
            ft.ResponsiveRow(
                [
                    ft.Container(panel([*head, ft.Row(buttons, wrap=True, spacing=Space.SM, run_spacing=Space.SM)]),
                                 col={"xs": 12, "lg": 7}),
                    ft.Container(setup, col={"xs": 12, "lg": 5}),
                ],
                spacing=Space.LG,
                run_spacing=Space.LG,
            ),
        ],
        spacing=Space.LG,
    )


__all__ = ["AdminContactsPage", "AdminDashboardPage", "AdminUsersPage", "AdminYoutubePage"]
