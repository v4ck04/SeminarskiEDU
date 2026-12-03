# VackoYT – development progress

Plan and UI preview: see the published plan artifact (architecture, design system, schema, phases).

| # | Phase | Status |
|---|-------|--------|
| 1 | Architecture & project setup | ✅ Done |
| 2 | Design system in code (theme, components, shells, router, guards) | ⏳ Next |
| 3 | Database models, migrations, init script with admins | ☐ |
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

## Verified versions
Python 3.13 · Flet 1.1.4 (declarative: `@ft.component`, `ft.Router`) · flet-webview 1.1.4 · SQLAlchemy 2.1.9 · Alembic 1.20 · bcrypt 5.1
