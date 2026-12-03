"""Login and registration pages."""

from __future__ import annotations

import flet as ft

from core.exceptions import AuthenticationError, ValidationError
from i18n import t
from state.context import AppContext, use_app
from ui.components import heading, muted, primary_button, secondary_button, text_field
from ui.navigation.routes import R, safe_next
from ui.theme import Radius, Space

GOOGLE_PROVIDER_KEY = "google"


def field_error(errors: dict[str, str], field: str, **params) -> str | None:  # noqa: ANN003
    key = errors.get(field)
    if key is None:
        return None
    from utils.validators import PASSWORD_MIN_LENGTH

    defaults = {"min": PASSWORD_MIN_LENGTH if "password" in key else 2, "max": 120}
    return t(key, **{**defaults, **params})


def auth_card(app: AppContext, children: list[ft.Control]) -> ft.Control:
    """Centered card used by the login and registration screens."""
    return ft.Container(
        alignment=ft.Alignment.TOP_CENTER,
        padding=ft.Padding.symmetric(horizontal=Space.MD, vertical=Space.XXL if not app.state.is_phone else Space.LG),
        content=ft.Container(
            width=440,
            padding=Space.XL if not app.state.is_phone else Space.LG,
            bgcolor=ft.Colors.SURFACE_CONTAINER_LOW,
            border=ft.Border.all(1, ft.Colors.OUTLINE_VARIANT),
            border_radius=Radius.LG,
            content=ft.Column(children, spacing=Space.MD, tight=True, horizontal_alignment=ft.CrossAxisAlignment.STRETCH),
        ),
    )


def form_error_banner(message: str | None) -> ft.Control:
    if not message:
        return ft.Container(visible=False)
    return ft.Container(
        bgcolor=ft.Colors.ERROR_CONTAINER,
        border_radius=Radius.SM,
        padding=ft.Padding.symmetric(horizontal=12, vertical=10),
        content=ft.Row(
            [ft.Icon(ft.Icons.ERROR_OUTLINE, color=ft.Colors.ON_ERROR_CONTAINER, size=18),
             ft.Text(message, color=ft.Colors.ON_ERROR_CONTAINER, size=13.5, expand=True)],
            spacing=10,
        ),
    )


def google_button(app: AppContext) -> ft.Control | None:
    google = app.services.settings.google
    if not google.enabled:
        return None

    async def start(_):
        from flet.auth.providers import GoogleOAuthProvider

        provider = GoogleOAuthProvider(
            client_id=google.client_id or "", client_secret=google.client_secret or "", redirect_url=google.redirect_url
        )
        try:
            await app.page.login(provider, scope=["openid"])
        except Exception as exc:  # noqa: BLE001
            app.toast_error(AuthenticationError("auth.google_failed"))
            raise exc

    return ft.OutlinedButton(
        content=ft.Row(
            [ft.Image(src="images/google.svg", width=18, height=18), ft.Text(t("auth.google_button"), weight=ft.FontWeight.W_600)],
            spacing=10,
            tight=True,
            alignment=ft.MainAxisAlignment.CENTER,
        ),
        on_click=start,
        style=ft.ButtonStyle(padding=ft.Padding.symmetric(horizontal=18, vertical=16), shape=ft.RoundedRectangleBorder(radius=Radius.SM)),
    )


def or_divider() -> ft.Row:
    line = ft.Container(height=1, bgcolor=ft.Colors.OUTLINE_VARIANT, expand=True)
    return ft.Row([line, muted(t("auth.or")), line], spacing=Space.SM, vertical_alignment=ft.CrossAxisAlignment.CENTER)


def switch_link(question: str, link: str, on_click) -> ft.Row:  # noqa: ANN001
    return ft.Row(
        [muted(question, size=14), ft.TextButton(content=link, on_click=on_click)],
        alignment=ft.MainAxisAlignment.CENTER,
        spacing=0,
        wrap=True,
    )


@ft.component
def LoginPage() -> ft.Control:
    app = use_app()
    email, set_email = ft.use_state("")
    password, set_password = ft.use_state("")
    errors, set_errors = ft.use_state({})
    banner, set_banner = ft.use_state(None)
    busy, set_busy = ft.use_state(False)
    next_route = safe_next(app.query("next"))

    def leave_if_signed_in():
        if app.state.is_authenticated:
            app.navigate(next_route)

    ft.use_effect(leave_if_signed_in, [app.state.is_authenticated])

    async def submit(_=None):
        if busy:
            return
        set_busy(True)
        set_errors({})
        set_banner(None)
        try:
            result = await app.run(app.services.auth.login, email, password)
        except ValidationError as exc:
            set_errors(exc.field_errors)
        except AuthenticationError as exc:
            set_banner(t(exc.message_key, **exc.params))
            set_password("")
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            await app.sign_in(result)
            app.toast(t("auth.logged_in"))
        finally:
            set_busy(False)

    children: list[ft.Control] = [
        ft.Column([heading(t("auth.login_title"), 2), muted(t("auth.login_subtitle"), size=15)], spacing=4, tight=True),
        form_error_banner(banner),
        text_field(t("auth.email"), email, lambda e: set_email(e.control.value), error=field_error(errors, "email"),
                   keyboard=ft.KeyboardType.EMAIL, autofocus=True, autofill_hints=[ft.AutofillHint.EMAIL]),
        text_field(t("auth.password"), password, lambda e: set_password(e.control.value), error=field_error(errors, "password"),
                   password=True, on_submit=submit, autofill_hints=[ft.AutofillHint.PASSWORD]),
        primary_button(t("auth.login_button"), submit, disabled=busy,
                       icon=None if not busy else ft.Icons.HOURGLASS_TOP),
    ]
    if (g := google_button(app)) is not None:
        children += [or_divider(), g]
    children.append(switch_link(t("auth.no_account"), t("auth.register_link"), lambda _: app.navigate(R.REGISTER)))
    return auth_card(app, children)


@ft.component
def RegisterPage() -> ft.Control:
    app = use_app()
    full_name, set_full_name = ft.use_state("")
    email, set_email = ft.use_state("")
    password, set_password = ft.use_state("")
    confirm, set_confirm = ft.use_state("")
    errors, set_errors = ft.use_state({})
    busy, set_busy = ft.use_state(False)

    def leave_if_signed_in():
        if app.state.is_authenticated:
            app.navigate(R.HOME)

    ft.use_effect(leave_if_signed_in, [app.state.is_authenticated])

    async def submit(_=None):
        if busy:
            return
        set_busy(True)
        set_errors({})
        try:
            result = await app.run(app.services.auth.register, full_name, email, password, confirm)
        except ValidationError as exc:
            set_errors(exc.field_errors)
        except Exception as exc:  # noqa: BLE001
            app.toast_error(exc)
        else:
            await app.sign_in(result)
            app.toast(t("auth.registered"))
        finally:
            set_busy(False)

    children: list[ft.Control] = [
        ft.Column([heading(t("auth.register_title"), 2), muted(t("auth.register_subtitle"), size=15)], spacing=4, tight=True),
        text_field(t("auth.full_name"), full_name, lambda e: set_full_name(e.control.value), error=field_error(errors, "full_name"),
                   autofocus=True, capitalization=ft.TextCapitalization.WORDS, autofill_hints=[ft.AutofillHint.NAME]),
        text_field(t("auth.email"), email, lambda e: set_email(e.control.value), error=field_error(errors, "email"),
                   keyboard=ft.KeyboardType.EMAIL, autofill_hints=[ft.AutofillHint.EMAIL]),
        text_field(t("auth.password"), password, lambda e: set_password(e.control.value), error=field_error(errors, "password"),
                   password=True, hint=t("validation.password_length", min=8), autofill_hints=[ft.AutofillHint.NEW_PASSWORD]),
        text_field(t("auth.password_confirm"), confirm, lambda e: set_confirm(e.control.value),
                   error=field_error(errors, "password_confirm"), password=True, on_submit=submit),
        primary_button(t("auth.register_button"), submit, disabled=busy),
    ]
    if (g := google_button(app)) is not None:
        children += [or_divider(), g]
    children.append(switch_link(t("auth.have_account"), t("auth.login_link"), lambda _: app.navigate(R.LOGIN)))
    return auth_card(app, children)


__all__ = ["GOOGLE_PROVIDER_KEY", "LoginPage", "RegisterPage", "auth_card", "field_error", "form_error_banner", "secondary_button"]
