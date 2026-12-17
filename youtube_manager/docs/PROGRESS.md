# JutjubAnaliza – development progress

Plan and UI preview: see the published plan artifact (architecture, design system, schema, phases).

| # | Phase | Status |
|---|-------|--------|
| 1 | Architecture & project setup | ✅ Done |
| 2 | Design system in code (theme, components, shells, router, guards) | ✅ Done |
| 3 | Database models, migrations, init script with admins | ✅ Done |
| 4 | Authentication & roles (email + Google OAuth) | ✅ Done |
| 5 | Public pages & YouTube integration | ✅ Done |
| 6 | News management & media uploads | ✅ Done |
| 7 | Messaging, favorites & sharing | ✅ Done |
| 8 | Administrator panel | ✅ Done |
| 9 | Full testing pass | ✅ Done |
| 10 | Polish: responsiveness, motion, performance, copy review | ✅ Done |
| 11 | README & documentation | ✅ Done |

## Phase 1 – done
- Project structure (Clean Architecture layers, see README).
- `config/settings.py`: typed settings from env / `.env`; Google OAuth from env or `client_secret*.json`; admin seeds; production guards for `SECRET_KEY`.
- `i18n/`: full Serbian (Latin) string catalog, Serbian plural rules, sr-Latn-RS number/date/relative-time formatting (Europe/Belgrade).
- `core/`: enums, typed exceptions carrying i18n keys, logging.
- `database/`: SQLAlchemy 2.1 base with naming conventions, timestamp mixins, engine/session scope (SQLite FK + WAL, PostgreSQL-ready), Alembic environment.
- Assets: logo (512/128/favicon), Sora + Inter fonts (OFL, verified č ć š ž đ).
- `app.py`: branded start screen, sr-Latn locale, verified running with `flet run --web`.
- Tests: 30 passing (settings, i18n, database session).

## Phase 2 – done
- `ui/theme.py`: JutjubAnaliza tokens (dark + light palettes), Material color-scheme mapping, component themes; WCAG contrast covered by tests.
- `ui/components/`: typography scale, buttons, empty/loading/error states, status chips, count badge, confirm dialog, text field, search, dropdown, paginator, thumbnail, video card, news card, avatar, favorite toggle, responsive card grid.
- `ui/layouts/`: PublicShell (top bar, user menu, unread badge, footer, phone bottom navigation, compact menu) and AdminShell (side rail with sections and badges, compact menu on phones).
- `ui/navigation/`: Serbian URL routes, `safe_next` (no open redirects), `require_user` / `require_admin` guards; AdminShell protects the whole `/admin` tree.
- `state/`: observable `AppState` (session user, theme, width breakpoints, unread count, favorites) provided via its own context so components re-render on change.
- `pages/router.py`: full route table for every screen in the spec; `/dizajn` component gallery in debug mode; 404 page inside the layout.
- Verified in Chromium: desktop, phone (390 px), dark and light themes, guest guard and admin layout.
- Tests: 39 passing.

## Phase 3 – done
- 14 tables: users, user_sessions, categories, videos, news, news_images, conversations, messages, favorites, favorite_lists, favorite_list_items, contact_submissions, activity_log, youtube_channel.
- Enums stored as VARCHAR + CHECK (portable); `UTCDateTime` keeps every timestamp timezone-aware UTC on SQLite and PostgreSQL and rejects naive datetimes.
- Deletion rules: user → cascades sessions, favorites, lists, conversations; video → cascades favorites and list items; category → videos keep `category_id = NULL`; admin → past replies keep `sender_id = NULL`; news author → RESTRICT.
- Constraints: unique email, google_sub, youtube_id (11 chars), share_id, (user, video) favorites, (user, list name), (list, video); scheduled news needs `publish_at`; empty messages rejected.
- Alembic `0001_initial_schema`, verified upgrade → model diff empty → downgrade, plus PostgreSQL offline SQL.
- `scripts/init_db.py`: migrations, two admins from env (bcrypt, generated password shown once, weak passwords refused, idempotent), default categories.
- `utils/security.py` (bcrypt, session token hashing, share ids, Fernet for OAuth tokens), `utils/validators.py` (email, password, YouTube URL), `utils/helpers.py` (Serbian-aware slugify).
- Repositories: generic base with pagination, users and sessions.
- Tests: 86 passing.

## Phase 4 – done
- `services/auth_service.py`: registration, email/password login, Google sign-in (links an existing account only for a Google-verified email), logout, sign-out from all other devices, profile update, password change (Google-only accounts can set a first password).
- Security: bcrypt, generic "wrong email or password" message, constant-time path for unknown emails, lockout for 15 min after 5 failed attempts, inactive accounts refused, only SHA-256 digests of session tokens stored, sessions expire after `SESSION_DAYS`, password change revokes other sessions.
- `state/context.py`: session token kept in browser storage (`SharedPreferences`), restored and re-validated on reload; theme choice persisted.
- Pages: `/prijava` (with safe `?next=` redirect), `/registracija`, `/profil`, `/profil/podesavanja`; Google button appears only when OAuth is configured.
- Role checks for later services: `AuthService.require_active_user` / `require_admin` re-read the user from the DB on every protected action.
- Verified in Chromium: registration with validation errors, login error banner, phone layout, session survives reload, profile edit with č ć š ž đ, password change, theme switch, logout, guard after logout.
- Tests: 110 passing.

## Phase 5 – done
- `services/video_service.py`: published-only catalogue, search, category filter, sort (newest/oldest/popular), pagination, detail, related videos, home sections (featured or newest hero, latest, popular).
- Search ignores case and Serbian diacritics ("cevapi" finds "Ćevapi") on SQLite and PostgreSQL via a folded `videos.search_text` column (migration `0002`, kept in sync by an ORM hook); LIKE wildcards are escaped.
- `integrations/youtube_api.py` + `services/youtube_service.py`: YouTube Data API v3 (API key or stored OAuth refresh token), uploads pagination, batch video details, ISO 8601 durations. Sync creates public videos, refreshes statistics, keeps admin choices (status, category, featured; titles of manually added videos), never deletes. Background sync every `YOUTUBE_SYNC_HOURS`; `python -m scripts.sync_youtube` on demand. Failures leave local data untouched.
- Pages: Home, `/video` (filters live in the URL: `?q=&kategorija=&sort=&strana=`; debounced search; back button works), `/video/<youtube id>` (embedded privacy-enhanced player with Serbian YouTube UI, share dialog with copy link, open on YouTube, expandable description, related videos), `/o-nama` (channel stats, mission, team = active administrators), `/kontakt` (validated form, rate limit 3 per 15 min per email).
- Embedded player: Flet's web server sends COOP/COEP headers that block cross-origin iframes; `core/asgi.py` removes them (and adds `nosniff` / referrer policy). Run the web app with `python app.py`.
- Settings repr hides secrets (`SECRET_KEY`, API key, OAuth secret, admin passwords).
- Verified in Chromium (desktop 1280 + phone 390): grid, search with diacritics, filters, pagination + back, player loads, share link copied, 404 video, about, contact errors + success.
- Tests: 165 passing (YouTube HTTP is mocked; a test fails if any translation key used in code is missing).

## Phase 6 – done
- `services/news_service.py`: public list (search ignoring case and diacritics via `news.search_text`, migration `0003`), latest, article by slug; admin list with status filter, create/edit with validation, delete (files removed after the commit), activity log entries.
- Statuses: draft (no date), scheduled (future date required, `DD.MM.GGGG. SS:MM`), published (keeps its original date when edited). Scheduled articles become public on time without a background job: an article is live when it is published/scheduled and `publish_at` has passed. The address (slug) stays fixed once an article has been public.
- `services/media_service.py`: images are checked by content (JPEG/PNG/WebP via Pillow, not by extension), limited by `MAX_UPLOAD_MB` and 40 MP (decompression bombs), rotated by EXIF, scaled to at most 1920 px and re-encoded to WebP, which strips metadata. Random file names under `assets/uploads/news/YYYY/MM/`; deletes are confined to the upload folder; `UPLOAD_DIR` must be inside `assets/`.
- Cover image (add/replace/remove) and gallery (up to 20 images, captions, reorder, remove); a failed batch upload leaves no stray files.
- Pages: `/vesti` (search + pagination in the URL), `/vesti/<slug>` (cover, Markdown body, embedded video, gallery with large-image viewer, share, latest news), home page news section, `/admin/vesti` (search, status filter, live/scheduled badges, edit, delete with confirmation), `/admin/vesti/nova` and `/admin/vesti/<id>` (editor with Markdown preview, status, scheduling, featured, cover and gallery).
- Markdown is rendered without raw HTML; internal links navigate inside the app, http(s)/mailto open externally, any other scheme is ignored.
- Verified in Chromium (desktop 1280 + phone 390): list, search, article with video and gallery, scheduled article returns 404 before its time, admin list and filters, validation errors, preview, save → edit URL, gallery editing.
- Tests: 202 passing.

## Phase 7 – done
- `services/library_service.py`: favorites (toggle, list newest first, hidden videos drop out), personal lists (create/rename/describe, privacy private/link/public, add/remove/reorder, limits of 50 lists and 200 videos), share links (`/deljeno/<id>`, renewable so an old link stops working), public profiles (`/korisnik/<id>`, only public lists). Other people's lists answer "not found"; an inactive owner hides their shared lists.
- `services/message_service.py`: user ↔ administrators conversations; reading marks the other side's messages as read; "Pročitano" receipts; archived conversations reopen on a new message; rate limits for regular users (5 new conversations per hour, 30 messages per 10 minutes).
- Pages: `/omiljeni`, `/liste`, `/liste/<id>`, `/deljeno/<id>`, `/korisnik/<id>`, `/poruke` and `/poruke/<id>` (two panes on desktop, one on phones; thread refreshes every 6 s). Video page: favorite, "Dodaj na listu" dialog (checkbox per list plus a new list inline), share.
- Unread messages and new contact requests are refreshed every 20 s and shown as badges in the top bar and admin menu.

## Phase 8 – done
- `services/admin_service.py` (every method re-checks the administrator role): dashboard numbers and recent activity, videos (search, category/status filters, add by YouTube URL with optional metadata fetch, edit, delete), categories (slug, duplicate check; deleting keeps videos uncategorised), users (search, role filter, promote/demote, deactivate — revokes sessions — and delete; nobody can change their own account and an author of news cannot be deleted), contact requests (status workflow new → read → answered/archived).
- YouTube: connect the channel with Google (scope `youtube.readonly`; the refresh token is stored encrypted), disconnect, manual sync, setup checklist.
- Pages: `/admin`, `/admin/video`, `/admin/video/novi`, `/admin/video/<id>`, `/admin/kategorije`, `/admin/korisnici`, `/admin/poruke`, `/admin/kontakt`, `/admin/youtube`. `pages/_pending.py` removed: every route is real.
- Verified in Chromium at 1280 and 390 (user and admin), no page or server errors.
- Tests: 229 passing.

## Phase 9 – done
- New tests: message rate limit (admins exempt) and body limits, list count/item limits, reorder at the edges, unknown contact status, YouTube status without configuration, `R.with_query`.
- `tests/unit/test_repo_hygiene.py`: `.gitignore` covers secrets, no `.env`/`client_secret*.json` is tracked, no Google secret/API key/private key in any tracked file, `.env.example` leaves every secret empty.
- Every page crawled in Chromium as guest, user and admin at 1280 and 390 px; a crash on the users/contacts pages (`padding` passed twice to a card) was found and fixed.
- Unused imports removed (pyflakes clean).
- Run: `python -m pytest` → 240 passing.

## Phase 10 – done
- Footer stays at the bottom of short pages (content gets a minimum height from the window height); on phones the footer drops its links because the bottom navigation already has them.
- Bottom navigation highlights the account tab on favorites, lists and messages.
- List rows on phones put the reorder/remove buttons on their own line so titles keep the full width.
- Admin: contact filters sit under the search field, category picker in the video editor fills its panel.
- Copy: gender-neutral wording without "/la" ("Autor liste: …", "Obrada: …").
- Checked in dark and light theme at 1280 and 390 px.

## Phase 11 – done
- `README.md`: features by role, requirements, installation, every environment variable, administrator setup (env-only, bcrypt-hashed passwords), Google sign-in and YouTube channel connection, security measures, tests, production deployment (reverse proxy with WebSockets, HTTPS, backups), project layout.

## Verified versions
Python 3.13 · Flet 1.1.4 (declarative: `@ft.component`, `ft.Router`) · flet-webview 1.1.4 · SQLAlchemy 2.1.9 · Alembic 1.20 · bcrypt 5.1
