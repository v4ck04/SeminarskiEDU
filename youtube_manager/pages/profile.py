"""User profile and account settings."""

from __future__ import annotations

import flet as ft

from core.exceptions import ValidationError
from i18n import format_date, t
from pages.auth import field_error
from state.context import use_app
from ui.components import (
    avatar,
    content_width,
    error_state,
    heading,
    loading_state,
    muted,
    page_header,
    primary_button,
    secondary_button,
    status_chip,
    text_field,
    title,
)
from ui.navigation.routes import R
from ui.theme import Radius, Space


def panel(children: list[ft.Control]) -> ft.Container:
    return ft.Container(
        padding=Space.LG,
        bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
        border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
        border_radius=Radius.MD,
        content=ft.Column(children, spacing=Space.MD, tight=True, horizontal_alignment=ft.CrossAxisAlignment.STRETCH),
    )


def use_profile(app, reload_key: int):  # noqa: ANN001, ANN201
    """Load the signed-in user's profile; returns (profile, error, loading)."""
    profile, set_profile = ft.use_state(None)
    error, set_error = ft.use_state(None)

    async def load():
        try:
            set_profile(await app.run(app.services.auth.get_profile, app.state.user.id))
            set_error(None)
        except Exception as exc:  # noqa: BLE001
            set_error(exc)

    ft.use_effect(lambda: app.page.run_task(load), [reload_key])
    return profile, error, profile is None and error is None


@ft.component
def ProfilePage() -> ft.Control:
    app = use_app()
    reload_key, set_reload = ft.use_state(0)
    profile, error, loading = use_profile(app, reload_key)
    full_name, set_full_name = ft.use_state(None)
    bio, set_bio = ft.use_state(None)
    errors, set_errors = ft.use_state({})
    busy, set_busy = ft.use_state(False)

    if loading:
        return content_width(loading_state())
    if error or profile is None:
        return content_width(error_state(on_retry=lambda _: set_reload(reload_key + 1)))

    name_value = profile.full_name if full_name is None else full_name
    bio_value = (profile.bio or "") if bio is None else bio

    async def save(_=None):
        set_busy(True)
        set_errors({})
        try:
            user = await app.run(app.services.auth.update_profile, profile.id, name_value, bio_value)
        except ValidationError as exc:
            set_errors(exc.field_errors)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            app.update_user(user)
            set_full_name(None)
            set_bio(None)
            set_reload(reload_key + 1)
            app.toast(t("profile.saved"))
        finally:
            set_busy(False)

    role_chip = status_chip(t(f"admin.users.role.{profile.role.value}"), "success" if profile.role.value == "admin" else "neutral")
    header_card = panel(
        [
            ft.Row(
                [
                    avatar(app.state.user.initials, profile.avatar_path, radius=36),
                    ft.Column(
                        [
                            heading(profile.full_name, 2),
                            muted(profile.email, size=14),
                            ft.Row([role_chip, muted(t("profile.member_since", date=format_date(profile.created_at)))], spacing=Space.SM, wrap=True),
                        ],
                        spacing=4,
                        tight=True,
                        expand=True,
                    ),
                ],
                spacing=Space.MD,
                vertical_alignment=ft.CrossAxisAlignment.CENTER,
            ),
            *([muted(profile.bio, size=14.5)] if profile.bio else []),
        ]
    )
    shortcuts = ft.Row(
        [
            secondary_button(t("nav.favorites"), lambda _: app.navigate(R.FAVORITES), icon=ft.Icons.FAVORITE_BORDER),
            secondary_button(t("nav.lists"), lambda _: app.navigate(R.LISTS), icon=ft.Icons.PLAYLIST_PLAY),
            secondary_button(t("nav.messages"), lambda _: app.navigate(R.MESSAGES), icon=ft.Icons.CHAT_BUBBLE_OUTLINE),
            secondary_button(t("nav.settings"), lambda _: app.navigate(R.SETTINGS), icon=ft.Icons.SETTINGS_OUTLINED),
        ],
        wrap=True,
        spacing=Space.SM,
    )
    edit_card = panel(
        [
            title(t("profile.edit")),
            text_field(t("auth.full_name"), name_value, lambda e: set_full_name(e.control.value), error=field_error(errors, "full_name"), max_length=120),
            text_field(t("profile.bio"), bio_value, lambda e: set_bio(e.control.value), error=field_error(errors, "bio", max=500),
                       multiline=True, min_lines=3, max_length=500),
            ft.Row([primary_button(t("action.save"), save, disabled=busy)], alignment=ft.MainAxisAlignment.END),
        ]
    )
    return content_width(
        ft.Column([page_header(t("profile.title")), header_card, shortcuts, edit_card], spacing=Space.LG)
    )


@ft.component
def SettingsPage() -> ft.Control:
    app = use_app()
    reload_key, set_reload = ft.use_state(0)
    profile, error, loading = use_profile(app, reload_key)
    current, set_current = ft.use_state("")
    new, set_new = ft.use_state("")
    confirm, set_confirm = ft.use_state("")
    errors, set_errors = ft.use_state({})
    busy, set_busy = ft.use_state(False)

    if loading:
        return content_width(loading_state())
    if error or profile is None:
        return content_width(error_state(on_retry=lambda _: set_reload(reload_key + 1)))

    async def change_password(_=None):
        set_busy(True)
        set_errors({})
        try:
            await app.run(app.services.auth.change_password, profile.id, current, new, confirm, app.session_token)
        except ValidationError as exc:
            set_errors(exc.field_errors)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            set_current("")
            set_new("")
            set_confirm("")
            set_reload(reload_key + 1)
            app.toast(t("profile.password_changed"))
        finally:
            set_busy(False)

    async def sign_out_everywhere(_):
        await app.run(app.services.auth.logout_everywhere, profile.id, app.session_token)
        app.toast(t("settings.signed_out_elsewhere"))

    password_fields: list[ft.Control] = []
    if profile.has_password:
        password_fields.append(
            text_field(t("profile.current_password"), current, lambda e: set_current(e.control.value),
                       error=field_error(errors, "current_password"), password=True)
        )
    else:
        password_fields.append(muted(t("settings.google_set_password"), size=14))
    password_fields += [
        text_field(t("profile.new_password"), new, lambda e: set_new(e.control.value), error=field_error(errors, "new_password"),
                   password=True, hint=t("validation.password_length", min=8)),
        text_field(t("auth.password_confirm"), confirm, lambda e: set_confirm(e.control.value),
                   error=field_error(errors, "password_confirm"), password=True, on_submit=change_password),
    ]

    return content_width(
        ft.Column(
            [
                page_header(t("nav.settings")),
                panel(
                    [
                        title(t("profile.change_password")),
                        muted(t("settings.password_hint"), size=13.5),
                        *password_fields,
                        ft.Row([primary_button(t("profile.change_password_button"), change_password, disabled=busy)], alignment=ft.MainAxisAlignment.END),
                    ]
                ),
                panel(
                    [
                        title(t("settings.appearance")),
                        muted(t("settings.theme"), size=14),
                        ft.Row(
                            [
                                ft.SegmentedButton(
                                    selected=["dark" if app.state.dark_mode else "light"],
                                    segments=[
                                        ft.Segment(value="dark", label=ft.Text(t("nav.theme_dark")), icon=ft.Icon(ft.Icons.DARK_MODE_OUTLINED)),
                                        ft.Segment(value="light", label=ft.Text(t("nav.theme_light")), icon=ft.Icon(ft.Icons.LIGHT_MODE_OUTLINED)),
                                    ],
                                    on_change=lambda e: app.toggle_theme() if (e.control.selected[0] == "dark") != app.state.dark_mode else None,
                                ),
                            ]
                        ),
                    ]
                ),
                panel(
                    [
                        title(t("settings.sessions")),
                        muted(t("settings.sessions_hint"), size=13.5),
                        ft.Row([secondary_button(t("settings.sign_out_elsewhere"), sign_out_everywhere, icon=ft.Icons.DEVICES_OTHER)]),
                        *(
                            [muted(t("settings.google_linked"), size=13)]
                            if profile.google_linked
                            else []
                        ),
                    ]
                ),
            ],
            spacing=Space.LG,
        )
    )
