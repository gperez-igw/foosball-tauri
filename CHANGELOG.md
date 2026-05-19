# Changelog

All notable changes to the foosball-tauri project are documented in this file.

## [Sprint-01] — 2026-05-19

First sprint — MVP of the Foosball mobile app (Tauri v2 + Vue 3).

### Added

**App foundation**
- Tauri v2 setup for desktop and mobile (iOS/Android) targets
- Vue 3 + Vite + TypeScript project, TailwindCSS with dark/light theme (OS preference + profile override)
- TanStack Vue Query, Pinia, Vue Router (hash history), PrimeVue (Toast + Tooltip)

**Authentication**
- Azure SSO login (flow B: system browser + Tauri deep link)
- JWT access/refresh token handling via `tauri-plugin-store`; PKCE verifier kept in memory
- HTTP interceptor with automatic 401 refresh and a single-flight refresh queue

**Features**
- Match creation (1v1 / 2v2 / 4v4) with format selector and player picker
- Score entry and quorum-based result confirmation flow
- User and pair leaderboards with time filters
- User profile view and edit
- Admin UI: result override and match deletion
- API error handling with localized toasts

**Quality**
- 97 Vitest unit tests (components, stores, composables)
- 9 Playwright e2e tests (login, create-match, leaderboard)
- README, API reference (`docs/API.md`), and deployment guide (`docs/DEPLOYMENT.md`)

### Fixed

- Code review remediation (11 findings): event-listener cleanup in `App.vue`, broken
  `PlayerPicker` user search (`useUsers.ts`), `AdminOverrideDialog` loading state,
  admin query key alignment, CSP `connect-src` narrowing, removed `as any` cast, and more.

### Known Limitations

- `POST /connect/exchange` not yet available in foosball-api — mocked via `VITE_AUTH_MOCK` (cr-001)
- `GET /users` endpoint missing — player names use a cache-scan workaround (GAP-1)
- Leaderboard `gamesPlayed` / `winRate` shown as `--` placeholders
- CSP `connect-src` must be set to the real API domain before production deployment
