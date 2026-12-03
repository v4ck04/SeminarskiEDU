# VackoYT

YouTube channel management application built with Python, Flet and SQLAlchemy.
The user interface is entirely in Serbian (Latin script, `sr-Latn-RS`); code and
technical documentation are in English.

> Work in progress — see [`docs/PROGRESS.md`](docs/PROGRESS.md). The full README
> (installation, configuration, database, administrators, deployment) is written in phase 11.

## Quick start (development)

```bash
cd youtube_manager
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # fill in values; never commit .env
python -m scripts.init_db     # migrations + both administrators + default categories
flet run --web app.py         # http://localhost:8550
pytest                        # run tests
```

## Project layout

```
app.py              entry point (ft.run)
config/             settings from environment
core/               enums, exceptions, logging
i18n/               Serbian UI strings and sr-Latn formatting
database/           engine, session scope, base model, Alembic migrations
models/             SQLAlchemy models
repositories/       data access
services/           business logic, permissions, YouTube/OAuth integration
ui/                 theme, reusable components, layouts, navigation
state/              shared observable app state
pages/              public, user and admin pages
utils/              validators, security helpers
scripts/            database initialization
assets/             logo, fonts, uploads (git-ignored)
tests/              unit and integration tests
```

## Secrets

`.env` and any Google `client_secret*.json` are git-ignored. Configure Google OAuth with
`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` or `GOOGLE_CLIENT_SECRET_FILE` (see `.env.example`).
