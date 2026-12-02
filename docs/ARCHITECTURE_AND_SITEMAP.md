# Calander.Q — Architecture, Sitemap & Quality Analysis

## 1. Website Sitemap

| Route / Surface | Purpose | Auth Required |
| --- | --- | --- |
| `/` | App Download Hub & Windows `amd64` desktop installer landing page | No |
| `/?open=calendar` | Main interactive calendar workspace (Day, 3-day, 5-day, Week, Month views) | No (optional sign-in for sync) |
| `/?page=download` | Explicit App Download Hub surface | No |
| `/?page=settings` | Application settings (calendars, weather, notifications, account) | No |
| `/?page=about` | Product overview & release info | No |
| `/?page=legal` | Privacy & terms information | No |
| `/sitemap.xml` | XML sitemap for search engines | No |
| `/robots.txt` | Crawler directives (`/api/` and `/downloads/` disallowed) | No |

---

## 2. Full-Stack Architecture

### Frontend (`src/`)
- **Entry & Shell**: `src/main.tsx`, `src/App.tsx` (state orchestration, calendar views, weather, world clocks, Google Calendar sync, local/server account sync).
- **Views & Components**:
  - `TimeGrid.tsx` / `MonthView.tsx`: High-performance day/week/month grids with drag-and-drop & keyboard shortcuts.
  - `LeftSidebar.tsx`: Mini calendar, regional holidays, personal layers, 35 world calendars across 8 categories, Google Calendar integration.
  - `RightPanel.tsx`: Live weather & alerts, world clock converter, time tracking timer, quick add event, tasks, availability sharing.
  - `AppDownloadHub.tsx`: Chunked SHA-256-verified Windows `amd64` `.exe` installer downloader (`/api/downloads/available` + `/api/downloads/chunk`), with GitHub Release & direct URL fallbacks.
  - `AuthModal.tsx`: Email/password sign-in, sign-up, password reset, profile management, and Google OAuth sign-in.
- **Services**:
  - `googleCalendar.ts`: Firebase Auth (popup + redirect fallback) and Google Calendar REST API v3 read/write client.
  - `authClient.ts`: Dual-mode session client — HTTP-only cookie + server sync on web; offline local storage inside installed PWA/Electron desktop app.
  - `weatherService.ts`, `worldTimeService.ts`, `timeTrackingService.ts`.

### Backend (`server.ts`, `server/`)
- **Express Server (`server.ts`)**:
  - Serves Vite dev middleware in development and `dist/` static SPA in production.
  - **Auth (`/api/auth/*`)**: Signup, login, logout, profile update, account deletion, email verification, password reset, and RS256-verified Firebase/Google OAuth (`/api/auth/oauth`).
  - **Sync (`/api/sync/*`)**: Authenticated event & preference persistence.
  - **Weather & Geocoding (`/api/weather`, `/api/geocode`)**: Open-Meteo / NWS / OpenStreetMap proxy with SSRF protection and coordinate validation.
  - **App Downloads (`/api/downloads/available`, `/api/downloads/chunk`, `/downloads/:filename`)**: Validates NSIS PE headers + SHA-256 checksums and serves `calander-q-setup-windows-amd64.exe` in 4 MB chunks.
- **Python Backend (`server/python_backend.py`)**: Lightweight stdlib HTTP sidecar (`127.0.0.1:5001`) proxied via `/api/python/health`.
- **Security (`server/security/`)**: Strict CSP (`Cross-Origin-Opener-Policy: same-origin-allow-popups` for Google OAuth popups), CORS origin allowlist, CSRF header/origin checks, per-route rate limiting, prototype-pollution key stripping, and path-confinement helpers.

### Desktop App (`electron/`)
- `electron/main.cjs` & `electron/preload.cjs`: Serves the built `dist/` bundle over `http://localhost:<ephemeral-port>` (so Firebase Google Auth recognizes `localhost`), allows Google OAuth popups in-app, and packages via `electron-builder.json` into `release/calander-q-setup-windows-amd64.exe`.
