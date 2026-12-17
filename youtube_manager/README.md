# JutjubAnaliza

JutjubAnaliza is a YouTube channel management app built with Python, Flet and SQLAlchemy.
It is a web app for the channel's visitors, registered users and administrators.

The user interface is entirely in Serbian (Latin script, `sr-Latn-RS`). The code and
the technical documentation are in English. Development history is in
[`docs/PROGRESS.md`](docs/PROGRESS.md).

## Features

**Visitors**
- Home page with the featured video, latest videos and news.
- Video catalog with search, category filter, sorting and pagination.
- Video page with an embedded player, related videos and sharing.
- News with Markdown text, a cover image, a gallery with a large-image viewer and embedded videos.
- "O nama" and "Kontakt" pages. The contact form is validated and rate limited.
- Shared lists (`/deljeno/<id>`) and public profiles (`/korisnik/<id>`).

**Registered users**
- Register and log in with email and password, or sign in with Google.
- Edit the profile and change the password.
- Favorite videos, and personal lists with three privacy levels:
  - private;
  - by link (the link can be renewed, which stops the old one working);
  - public (shown on the profile).
- Add a video to a list, reorder a list, remove a video from a list, and share a list.
- Private messages with the administrators, with unread badges and read receipts.

**Administrators** (`/admin`)
- Dashboard: counters, recent activity, quick actions and the channel's state.
- Videos: search and filters; add a video by YouTube address (the title and description can be fetched); edit, hide, feature or delete a video.
- Categories: add, rename and delete. Deleting a category keeps its videos, without a category.
- News: drafts, scheduled publishing and immediate publishing; cover image and gallery.
- Users: search; promote or demote; deactivate (this ends the user's sessions); delete.
- Messages: conversations with users, with filters, archiving and search.
- Contact requests: new → read → answered or archived, with a reply by email or in-app message.
- YouTube: connect the channel with Google, sync now, disconnect.

## Requirements

- Python 3.12 or newer (developed on 3.13).
- A modern browser.
- Optional:
  - PostgreSQL instead of the default SQLite;
  - a Google Cloud project, for Google sign-in and the YouTube API.

## Installation

```bash
cd youtube_manager
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                 # then fill in the values (see below)
python -m scripts.init_db            # migrations, administrators, default categories
python app.py                        # http://localhost:8550
```

Start the app with `python app.py`, not with `flet run --web`. It serves the app
through `core.asgi.EmbedFriendlyHeaders`, which the embedded YouTube player needs.

`python app.py --desktop` opens a desktop window instead. On Windows and Linux,
videos then open on YouTube instead of playing inside the window.

## Configuration (`.env`)

All settings come from environment variables. `.env.example` lists every one of
them with comments.

| Variable | Purpose |
|---|---|
| `APP_ENV` | `development` or `production`. Production requires a strong `SECRET_KEY`. |
| `APP_HOST`, `APP_PORT` | Address the server listens on (default `127.0.0.1:8550`). |
| `APP_PUBLIC_URL` | Public address used in share links. |
| `SECRET_KEY` | At least 32 random characters: `python -c "import secrets; print(secrets.token_urlsafe(48))"`. It also encrypts the stored YouTube token, so keep it stable. |
| `DATABASE_URL` | Empty means SQLite in `data/`. For PostgreSQL: `postgresql+psycopg://user:password@host:5432/vackoyt` (install `psycopg[binary]`). |
| `UPLOAD_DIR`, `MAX_UPLOAD_MB` | Folder for uploaded images (must be inside `assets/`) and the upload size limit. |
| `SESSION_DAYS`, `PAGE_SIZE` | Session length in days, and items per page. |
| `YOUTUBE_API_KEY`, `YOUTUBE_CHANNEL_ID` | Public channel data without OAuth. |
| `YOUTUBE_SYNC_HOURS` | Background sync interval in hours (`0` means manual sync only). |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` or `GOOGLE_CLIENT_SECRET_FILE` | Google OAuth client, used for Google sign-in and for connecting the channel. |
| `GOOGLE_REDIRECT_URL` | Default `http://localhost:8550/oauth_callback`. It must match the redirect URI registered in Google Cloud exactly. |
| `ADMIN_1_*`, `ADMIN_2_*` | Email, name and password of the two initial administrators. |

## Administrators

`python -m scripts.init_db` runs the migrations and creates the two administrators
from `ADMIN_1_*` / `ADMIN_2_*`.

- Passwords are never stored in the code or in plain text. They are read from the environment and stored as bcrypt hashes.
- If a password variable is empty, the script generates a strong password and prints it once.
- After the first run, remove the passwords from `.env`.
- `python -m scripts.init_db --reset-admin-passwords` sets the passwords from the environment again.
- More administrators can be promoted from **Upravljanje korisnicima**.
- An administrator cannot demote, deactivate or delete their own account, so the site always keeps an active administrator.

## Google sign-in and the YouTube channel

1. In Google Cloud Console:
   - create an OAuth client of type *Web application*;
   - add `GOOGLE_REDIRECT_URL` under *Authorized redirect URIs*;
   - enable **YouTube Data API v3**.
2. Configure the client in one of two ways:
   - put the client ID and secret into `.env`; or
   - save the downloaded `client_secret_*.json` outside the repository and point `GOOGLE_CLIENT_SECRET_FILE` to it.
3. Users can now choose **Prijavi se preko Google naloga** on the login page.
4. To connect the channel, an administrator opens **YouTube kanal → Poveži YouTube kanal** and allows read-only access (`youtube.readonly`).
   - The refresh token is stored encrypted with `SECRET_KEY`.
   - The channel is then synced in the background every `YOUTUBE_SYNC_HOURS`, and on demand with **Sinhronizuj sa YouTube-om**.

Without OAuth, `YOUTUBE_API_KEY` + `YOUTUBE_CHANNEL_ID` are enough to import the
channel's public videos. With no YouTube configuration at all, the app shows the
videos stored in its database. Administrators can add those by URL.

Sync rules:
- It never deletes videos.
- It does not override the administrator's choice of status, category or featured videos.

`python -m scripts.sync_youtube` runs one sync from the command line.

## Security

- Passwords are hashed with bcrypt.
- Login is protected against brute force by temporary lockout after failed attempts.
- Sessions:
  - are stored as SHA-256 hashes of random tokens;
  - expire after `SESSION_DAYS`;
  - are revoked when a password changes or an account is deactivated.
- Every service method checks the role on the server. Hiding a button in the UI is never the only protection.
- Abuse limits apply to the contact form and to messages: 5 new conversations per hour and 30 messages per 10 minutes for regular users.
- Uploaded images:
  - are checked by their content;
  - are resized and re-encoded to WebP, which strips metadata;
  - are stored under random file names.
- Markdown is rendered without raw HTML. Only http(s) and mailto links open externally.
- Login redirects only accept internal paths, which prevents open redirects.
- `.env`, `client_secret*.json`, the database and uploads are git-ignored.
  - `tests/unit/test_repo_hygiene.py` fails if a secret file or a Google key ever gets tracked.

## Tests

```bash
python -m pytest            # 240 tests: unit + integration (temporary SQLite, mocked YouTube)
```

## Deployment

1. Set `APP_ENV=production` and a strong `SECRET_KEY`. Use PostgreSQL through `DATABASE_URL` if you expect many users.
2. Run `python -m scripts.init_db` once, then remove the admin passwords from the environment.
3. Run the app as a service. Either:
   - `python app.py` with `APP_HOST=0.0.0.0`; or
   - `uvicorn "app:create_web_app" --factory --host 0.0.0.0 --port 8550`.
4. Put it behind a reverse proxy (nginx, Caddy) with HTTPS. Forward WebSockets (`Upgrade` / `Connection` headers), because Flet uses them.
5. Set `APP_PUBLIC_URL` and `GOOGLE_REDIRECT_URL` to the public HTTPS address, and register that redirect URI in Google Cloud.
6. Back up the database and `assets/uploads/` together.

Database migrations use Alembic (`database/migrations`). `scripts.init_db` applies
them, and so does `alembic upgrade head`.

## Project layout

```
app.py              entry point (uvicorn web server / desktop window)
config/             settings from environment
core/               enums, exceptions, logging, ASGI headers
i18n/               Serbian UI strings and sr-Latn formatting (dates, numbers, plurals)
database/           engine, session scope, base model, Alembic migrations
models/             SQLAlchemy models
repositories/       data access
services/           business logic and permission checks (auth, videos, news, media,
                    library, messages, admin, YouTube sync, contact)
integrations/       YouTube Data API client
ui/                 theme, reusable components, layouts, navigation
state/              shared observable app state, hooks, polling
pages/              public, user and admin pages
utils/              validators, security helpers
scripts/            database initialization, YouTube sync
assets/             logo, fonts, uploads (git-ignored)
tests/              unit and integration tests
```
