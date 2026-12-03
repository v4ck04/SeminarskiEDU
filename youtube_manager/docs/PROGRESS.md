# VackoYT – development progress

Plan and UI preview: see the published plan artifact (architecture, design system, schema, phases).

| # | Phase | Status |
|---|-------|--------|
| 1 | Architecture & project setup | ✅ Done |
| 2 | Design system in code (theme, components, shells, router, guards) | ✅ Done |
| 3 | Database models, migrations, init script with admins | ⏳ Next |
| 4 | Authentication & roles (email + Google OAuth) | ☐ |
| 5 | Public pages & YouTube integration | ☐ |
| 6 | News management & media uploads | ☐ |
| 7 | Messaging, favorites & sharing | ☐ |
| 8 | Administrator panel | ☐ |
| 9 | Full testing pass | ☐ |
| 10 | Polish: responsiveness, motion, performance, copy review | ☐ |
| 11 | README & documentation | ☐ |

## Phase 1 – done
- Project structure (Clean Architecture layers, see README).
- `config/settings.py`: typed settings from env / `.env`; Google OAuth from env or `client_secret*.json`; admin seeds; production guards for `SECRET_KEY`.
- `i18n/`: full Serbian (Latin) string catalog, Serbian plural rules, sr-Latn-RS number/date/relative-time formatting (Europe/Belgrade).
- `core/`: enums, typed exceptions carrying i18n keys, logging.
- `database/`: SQLAlchemy 2.1 base with naming conventions, timestamp mixins, engine/session scope (SQLite FK + WAL, PostgreSQL-ready), Alembic environment.
- Assets: VackoYT logo (512/128/favicon), Sora + Inter fonts (OFL, verified č ć š ž đ).
- `app.py`: branded start screen, sr-Latn locale, verified running with `flet run --web`.
- Tests: 30 passing (settings, i18n, database session).

## Phase 2 – done
- `ui/theme.py`: VackoYT tokens (dark + light palettes), Material color-scheme mapping, component themes; WCAG contrast covered by tests.
- `ui/components/`: typography scale, buttons, empty/loading/error states, status chips, count badge, confirm dialog, text field, search, dropdown, paginator, thumbnail, video card, news card, avatar, favorite toggle, responsive card grid.
- `ui/layouts/`: PublicShell (top bar, user menu, unread badge, footer, phone bottom navigation, compact menu) and AdminShell (side rail with sections and badges, compact menu on phones).
- `ui/navigation/`: Serbian URL routes, `safe_next` (no open redirects), `require_user` / `require_admin` guards; AdminShell protects the whole `/admin` tree.
- `state/`: observable `AppState` (session user, theme, width breakpoints, unread count, favorites) provided via its own context so components re-render on change.
- `pages/router.py`: full route table for every screen in the spec; `/dizajn` component gallery in debug mode; 404 page inside the layout.
- Verified in Chromium: desktop, phone (390 px), dark and light themes, guest guard and admin layout.
- Tests: 39 passing.

### Pending pages
Screens not yet implemented render `pages/_pending.py` (their real title and empty state). Each later phase replaces its entries in `pages/router.py`.

## Verified versions
Python 3.13 · Flet 1.1.4 (declarative: `@ft.component`, `ft.Router`) · flet-webview 1.1.4 · SQLAlchemy 2.1.9 · Alembic 1.20 · bcrypt 5.1
