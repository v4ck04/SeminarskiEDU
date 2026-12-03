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
python app.py                 # web app: http://localhost:8550
python -m scripts.sync_youtube   # optional: import the channel's videos now
pytest                        # run tests
```

Use `python app.py` (not `flet run --web`): it serves the app through
`core.asgi.EmbedFriendlyHeaders`, which the embedded YouTube player needs.
`python app.py --desktop` opens a desktop window (on Windows/Linux the player
opens videos on YouTube instead of embedding them).

## YouTube

Public pages always read from the local database. Videos come from the channel
sync (`YOUTUBE_API_KEY` + `YOUTUBE_CHANNEL_ID`, or the channel an administrator
connects with Google in the admin panel), which runs in the background every `YOUTUBE_SYNC_HOURS`
and on demand. If YouTube is unreachable, the stored videos keep being shown.

## News and images

Administrators write news in Markdown at `/admin/vesti`, save them as drafts,
schedule them (they appear on the site at the chosen time, no extra process
needed) or publish them immediately. Uploaded images are verified, resized and
re-encoded to WebP without metadata, and stored under `assets/uploads/`
(git-ignored; back this folder up together with the database).

## Project layout

```
app.py              entry point (uvicorn web server / desktop window)
config/             settings from environment
core/               enums, exceptions, logging
i18n/               Serbian UI strings and sr-Latn formatting
database/           engine, session scope, base model, Alembic migrations
models/             SQLAlchemy models
repositories/       data access
services/           business logic, permissions, YouTube sync
integrations/       YouTube Data API client
ui/                 theme, reusable components, layouts, navigation
state/              shared observable app state
pages/              public, user and admin pages
utils/              validators, security helpers
scripts/            database initialization, YouTube sync
assets/             logo, fonts, uploads (git-ignored)
tests/              unit and integration tests
```

## Secrets

`.env` and any Google `client_secret*.json` are git-ignored. Configure Google OAuth with
`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` or `GOOGLE_CLIENT_SECRET_FILE` (see `.env.example`).
