"""About ("O nama") and Contact pages."""

from __future__ import annotations

import flet as ft

from core.exceptions import ValidationError
from i18n import format_compact_number, format_number, t
from pages.auth import field_error
from services.contact_service import MESSAGE_MAX, MESSAGE_MIN
from services.dto import ChannelInfo, TeamMember
from state.context import use_app
from state.hooks import use_async
from ui.components import avatar, body, content_width, heading, muted, page_header, primary_button, secondary_button, text_field, title
from ui.navigation.routes import R
from ui.theme import Radius, Space


def card(children: list[ft.Control], stretch: bool = False, **kwargs) -> ft.Container:  # noqa: ANN003
    """Surface card; `stretch=True` makes children (form fields) fill the width."""
    return ft.Container(
        padding=Space.LG,
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        border_radius=Radius.MD,
        content=ft.Column(
            children,
            spacing=Space.SM,
            tight=True,
            horizontal_alignment=ft.CrossAxisAlignment.STRETCH if stretch else ft.CrossAxisAlignment.START,
        ),
        **kwargs,
    )


def _big_number(value: int) -> str:
    return format_number(value) if value < 100_000 else format_compact_number(value)


def stat_tile(icon: ft.IconData, value: str, label: str) -> ft.Container:
    return card(
        [
            ft.Icon(icon, color=ft.Colors.PRIMARY, size=22),
            ft.Text(value, size=26, weight=ft.FontWeight.W_700),
            muted(label, size=13),
        ],
        col={"xs": 12, "sm": 4},
    )


def stats_row(channel: ChannelInfo | None) -> ft.Control:
    if channel is None:
        return ft.Container()
    tiles = [
        stat_tile(ft.Icons.SMART_DISPLAY_OUTLINED, format_number(channel.video_count), t("about.stats_videos")),
        stat_tile(ft.Icons.VISIBILITY_OUTLINED, _big_number(channel.total_views), t("about.stats_views")),
    ]
    if channel.subscriber_count is not None:
        tiles.append(stat_tile(ft.Icons.GROUP_OUTLINED, _big_number(channel.subscriber_count), t("about.stats_subscribers")))
    return ft.ResponsiveRow(tiles, spacing=Space.MD, run_spacing=Space.MD)


def team_member(member: TeamMember) -> ft.Container:
    return card(
        [
            ft.Row(
                [avatar(member.initials, member.avatar_path, radius=26), title(member.full_name, expand=True)],
                spacing=Space.SM,
                vertical_alignment=ft.CrossAxisAlignment.CENTER,
            ),
            *([muted(member.bio, size=14)] if member.bio else []),
        ],
        col={"xs": 12, "md": 6},
    )


def offer_item(icon: ft.IconData, text: str) -> ft.Row:
    return ft.Row(
        [ft.Icon(icon, color=ft.Colors.PRIMARY, size=20), body(text, expand=True)],
        spacing=Space.SM,
        vertical_alignment=ft.CrossAxisAlignment.START,
    )


@ft.component
def AboutPage() -> ft.Control:
    app = use_app()
    channel = use_async(app, app.services.youtube.channel_info, deps=[])
    team = use_async(app, app.services.youtube.team, deps=[])
    info: ChannelInfo | None = channel.data

    links: list[ft.Control] = []
    if info and info.url:
        links.append(primary_button(t("home.subscribe"), lambda _: app.page.run_task(app.open_url, info.url), icon=ft.Icons.SUBSCRIPTIONS_OUTLINED))
    links.append(secondary_button(t("nav.videos"), lambda _: app.navigate(R.VIDEOS), icon=ft.Icons.PLAY_ARROW_ROUNDED))

    mission = card(
        [
            title(t("about.mission")),
            body(t("about.mission_text")),
            ft.Container(height=Space.XS),
            title(t("about.offer_title")),
            offer_item(ft.Icons.SMART_DISPLAY_OUTLINED, t("about.offer_videos")),
            offer_item(ft.Icons.NEWSPAPER_OUTLINED, t("about.offer_news")),
            offer_item(ft.Icons.PLAYLIST_PLAY, t("about.offer_lists")),
            offer_item(ft.Icons.CHAT_BUBBLE_OUTLINE, t("about.offer_messages")),
        ]
    )
    members = team.data or []
    team_section: list[ft.Control] = [heading(t("about.creators"), 3)]
    if members:
        team_section.append(ft.ResponsiveRow([team_member(m) for m in members], spacing=Space.MD, run_spacing=Space.MD))
    elif not team.loading:
        team_section.append(muted(t("about.team_empty"), size=14))

    cta = card(
        [
            title(t("about.cta_title")),
            muted(t("about.cta_text"), size=14),
            ft.Row([primary_button(t("nav.contact"), lambda _: app.navigate(R.CONTACT), icon=ft.Icons.MAIL_OUTLINE)]),
        ]
    )
    return content_width(
        ft.Column(
            [
                page_header(t("about.title"), t("about.intro"), overline=info.title if info and info.title else t("app.name")),
                ft.Row(links, wrap=True, spacing=Space.SM),
                stats_row(info),
                mission,
                *team_section,
                ft.Column([heading(t("about.links"), 3), cta], spacing=Space.MD, tight=True),
            ],
            spacing=Space.LG,
        )
    )


@ft.component
def ContactPage() -> ft.Control:
    app = use_app()
    user = app.state.user
    name, set_name = ft.use_state(user.full_name if user else "")
    email, set_email = ft.use_state(user.email if user else "")
    subject, set_subject = ft.use_state("")
    message, set_message = ft.use_state("")
    errors, set_errors = ft.use_state({})
    busy, set_busy = ft.use_state(False)
    sent, set_sent = ft.use_state(False)

    async def submit(_=None):
        if busy:
            return
        set_busy(True)
        set_errors({})
        try:
            await app.run(app.services.contact.submit, name, email, subject, message, user.id if user else None)
        except ValidationError as exc:
            set_errors(exc.field_errors)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            set_subject("")
            set_message("")
            set_sent(True)
        finally:
            set_busy(False)

    def edit(setter):  # noqa: ANN001, ANN202
        def handler(e: ft.Event) -> None:
            setter(e.control.value)
            if sent:
                set_sent(False)

        return handler

    form = card(
        [
            *([_success_banner()] if sent else []),
            ft.ResponsiveRow(
                [
                    ft.Container(text_field(t("contact.name"), name, edit(set_name), error=field_error(errors, "name"), max_length=120,
                                            capitalization=ft.TextCapitalization.WORDS), col={"xs": 12, "md": 6}),
                    ft.Container(text_field(t("contact.email"), email, edit(set_email), error=field_error(errors, "email"),
                                            keyboard=ft.KeyboardType.EMAIL), col={"xs": 12, "md": 6}),
                ],
                spacing=Space.MD,
                run_spacing=Space.MD,
            ),
            text_field(t("contact.subject"), subject, edit(set_subject), error=field_error(errors, "subject", min=3, max=150), max_length=150),
            text_field(t("contact.message"), message, edit(set_message),
                       error=field_error(errors, "message", min=MESSAGE_MIN, max=MESSAGE_MAX),
                       hint=t("contact.message_hint"), multiline=True, min_lines=6, max_length=MESSAGE_MAX),
            ft.Row([primary_button(t("contact.submit"), submit, disabled=busy, icon=ft.Icons.SEND_OUTLINED)], alignment=ft.MainAxisAlignment.END),
        ],
        stretch=True,
    )
    aside: list[ft.Control] = [
        card([ft.Icon(ft.Icons.SCHEDULE, color=ft.Colors.PRIMARY), muted(t("contact.direct"), size=14)]),
    ]
    if user:
        aside.append(
            card(
                [
                    ft.Icon(ft.Icons.CHAT_BUBBLE_OUTLINE, color=ft.Colors.PRIMARY),
                    muted(t("contact.logged_in_hint"), size=14),
                    ft.Row([secondary_button(t("contact.open_messages"), lambda _: app.navigate(R.MESSAGES))]),
                ]
            )
        )
    return content_width(
        ft.Column(
            [
                page_header(t("contact.title"), t("contact.subtitle")),
                ft.ResponsiveRow(
                    [
                        ft.Container(form, col={"xs": 12, "lg": 8}),
                        ft.Container(ft.Column(aside, spacing=Space.MD, tight=True), col={"xs": 12, "lg": 4}),
                    ],
                    spacing=Space.LG,
                    run_spacing=Space.LG,
                ),
            ],
            spacing=Space.LG,
        )
    )


def _success_banner() -> ft.Container:
    return ft.Container(
        bgcolor=ft.Colors.PRIMARY_CONTAINER,
        border_radius=Radius.SM,
        padding=ft.Padding.symmetric(horizontal=12, vertical=10),
        content=ft.Row(
            [ft.Icon(ft.Icons.CHECK_CIRCLE_OUTLINE, color=ft.Colors.ON_PRIMARY_CONTAINER, size=18),
             ft.Text(t("contact.success"), color=ft.Colors.ON_PRIMARY_CONTAINER, size=13.5, expand=True)],
            spacing=10,
        ),
    )


__all__ = ["AboutPage", "ContactPage"]
