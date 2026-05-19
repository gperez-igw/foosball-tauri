# Foosball Aziendale

A mobile-first application built with Tauri v2 + Vue 3 for recording and managing company foosball (table football) matches. Designed for use during lunch breaks from a mobile phone. Supports Azure SSO authentication, match creation (1v1, 2v2, 4v4), result confirmation via quorum voting, leaderboards, and admin result overrides.

The app communicates with the external **foosball-api** REST backend. No server-side logic lives in this repository — only the Tauri shell (Rust, for secure token storage and deep-link handling) and the Vue 3 frontend.

---

## Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js | 20+ |
| Rust toolchain | stable (install via [rustup](https://rustup.rs)) |
| `@tauri-apps/cli` | included in devDependencies (`npm run tauri`) |
| Android Studio | required for Android builds |
| Xcode + iOS SDK | required for iOS builds (macOS only) |

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
# Edit .env.local and set VITE_API_BASE_URL to the foosball-api base URL
```

Environment variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | Yes | Base URL of foosball-api, e.g. `https://api.example.com/api/v1` |
| `VITE_AUTH_MOCK` | No | Set to `true` to bypass real Azure SSO login (development only — see note below) |

> **VITE_AUTH_MOCK**: When set to `true`, the `POST /connect/exchange` call returns a static `TokenPair` fixture without contacting the backend. Allows frontend development and testing without a live foosball-api. Must NOT be set in production builds.

### 3. Run in development (browser)

```bash
npm run dev
```

Opens the Vite dev server at `http://localhost:1420`.

### 4. Run with Tauri desktop (dev)

```bash
npm run tauri dev
```

Opens a native desktop window. Requires the Rust toolchain.

### 5. Run on Android

```bash
npm run tauri android dev
```

Requires Android Studio with an emulator or a connected device.

### 6. Run on iOS (macOS only)

```bash
npm run tauri ios dev
```

Requires Xcode with an iOS simulator or a connected device.

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server (browser only) |
| `npm run build` | Type-check with `vue-tsc` then build production bundle |
| `npm run tauri` | Run any Tauri CLI command |
| `npm run tauri dev` | Launch Tauri desktop app in dev mode |
| `npm run test` | Run Vitest unit tests (single pass) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:e2e` | Run Playwright e2e tests |
| `npm run preview` | Preview the Vite production build in the browser |

---

## Project Structure

```
foosball-tauri/
├── src/                         # Vue 3 frontend
│   ├── main.ts                  # App bootstrap — Pinia, vue-query, router, PrimeVue
│   ├── App.vue                  # Root component — dark/light class management
│   ├── style.css                # CSS custom properties (design tokens)
│   ├── primevue-pt.ts           # Global PrimeVue pass-through config (unstyled mode)
│   ├── api/                     # HTTP layer — one module per resource
│   │   ├── client.ts            # Axios instance with 401 interceptor and token refresh
│   │   ├── types.ts             # TypeScript types derived from docs/api.yaml
│   │   ├── auth.ts              # /auth/* and /connect/exchange endpoints
│   │   ├── matches.ts           # /matches/* endpoints
│   │   ├── confirmations.ts     # /matches/:id/confirmations/* endpoints
│   │   ├── leaderboard.ts       # /leaderboard/* endpoints
│   │   ├── users.ts             # User search (cache-scan workaround — see Known Gaps)
│   │   └── admin.ts             # /admin/* endpoints
│   ├── stores/                  # Pinia stores (client-only state)
│   │   ├── auth.ts              # Session state: user, isAuthenticated, isAdmin
│   │   ├── theme.ts             # Theme preference: dark/light/system
│   │   └── ui.ts                # UI flags: isOffline
│   ├── composables/             # TanStack Query wrappers (server state)
│   │   ├── useAuth.ts           # Login/logout/token refresh orchestration
│   │   ├── useMatches.ts        # Match list and single match detail
│   │   ├── useMatchMutations.ts # Create/update/add players/submit result
│   │   ├── useConfirmations.ts  # Quorum status, confirm, and cancel mutations
│   │   ├── useLeaderboard.ts    # User and pair leaderboards with time filter
│   │   ├── useUsers.ts          # Player search (cache-scan workaround)
│   │   ├── useProfile.ts        # Current user profile read and update
│   │   ├── useAdmin.ts          # Admin overrides, deletes, audit log
│   │   └── useNetwork.ts        # Online/offline detection
│   ├── router/                  # vue-router with hash history (required for Tauri)
│   │   ├── index.ts             # Route definitions with lazy-loaded views
│   │   └── guards.ts            # Auth and admin navigation guards
│   ├── layouts/                 # Page layout wrappers
│   │   ├── AppLayout.vue        # Bottom nav + offline banner + toast portal
│   │   └── AuthLayout.vue       # Centered card layout for /login
│   ├── views/                   # Route-level components (all lazy-loaded)
│   │   ├── LoginView.vue        # /login
│   │   ├── HomeView.vue         # / (match list with load-more)
│   │   ├── MatchNewView.vue     # /matches/new (step 1: format selection)
│   │   ├── MatchPlayersView.vue # /matches/new/players (step 2: player slots)
│   │   ├── MatchDetailView.vue  # /matches/:id (result, quorum, admin actions)
│   │   ├── LeaderboardView.vue  # /leaderboard (users + pairs tabs, time filter)
│   │   ├── ProfileView.vue      # /profile (display name edit, theme toggle)
│   │   ├── AdminView.vue        # /admin (admin-only match management)
│   │   └── NotFoundView.vue     # * (404)
│   ├── components/              # Reusable UI components
│   │   ├── MatchCard.vue
│   │   ├── PlayerSlot.vue
│   │   ├── Avatar.vue
│   │   ├── BottomNav.vue
│   │   ├── PageHeader.vue
│   │   ├── QuorumPanel.vue
│   │   ├── ScoreInput.vue
│   │   ├── MatchFormatSelector.vue
│   │   ├── PlayerPicker.vue
│   │   ├── LeaderboardRow.vue
│   │   ├── TimeFilterChips.vue
│   │   ├── StatusBadge.vue
│   │   ├── AdminOverrideDialog.vue
│   │   ├── AdminDeleteDialog.vue
│   │   ├── EmptyState.vue
│   │   ├── OfflineBanner.vue
│   │   └── skeletons/           # Loading skeleton placeholders
│   └── __tests__/               # Vitest unit tests
├── src-tauri/                   # Tauri / Rust shell
│   ├── src/
│   │   ├── main.rs              # Mobile entry point (thin passthrough)
│   │   └── lib.rs               # Plugin registration, deep-link handler
│   ├── capabilities/
│   │   └── default.json         # Tauri permission declarations
│   ├── Cargo.toml               # Rust dependencies
│   └── tauri.conf.json          # App config, CSP, bundle settings
├── tests/
│   └── e2e/                     # Playwright e2e tests
├── docs/
│   ├── api.yaml                 # External foosball-api OpenAPI spec (read-only)
│   ├── API.md                   # Human-readable API reference
│   └── DEPLOYMENT.md            # Build and deployment guide
├── references/                  # Stack-specific best practices for contributors
├── .env.local.example           # Environment variable template
├── index.html                   # Vite entry point
├── vite.config.ts               # Vite configuration
├── vitest.config.ts             # Vitest configuration
├── tailwind.config.js           # Tailwind CSS + design tokens
└── tsconfig.json                # TypeScript strict configuration
```

---

## Features

- **Azure SSO login** — PKCE-based auth flow via system browser; tokens stored in encrypted native storage (`tauri-plugin-store`); automatic token refresh on 401 responses.
- **Match creation** — Two-step wizard: select format (1v1, 2v2, 4v4), then assign players to team slots.
- **Result submission** — Submit scores to trigger the confirmation quorum phase.
- **Quorum confirmation** — Each match player votes to confirm the result; match locks when `floor(n/2)+1` votes are reached.
- **Leaderboard** — User and pair win rankings with week/month/year/total time filters.
- **Profile** — View and edit display name; toggle dark/light/system theme.
- **Admin panel** — Override confirmed match scores or delete any match (admin users only).
- **Offline detection** — Offline banner shown when the device loses network; TanStack Query pauses and retries automatically on reconnect.

---

## Tech Stack

| Concern | Technology |
|---------|-----------|
| App shell | Tauri v2 (iOS + Android + Desktop) |
| Frontend framework | Vue 3.5 (`<script setup lang="ts">`) |
| Build tool | Vite 6 |
| Client state | Pinia 3 |
| Server state / caching | @tanstack/vue-query 5 |
| UI components | PrimeVue 4 (unstyled) + TailwindCSS 3 |
| HTTP client | Axios 1 |
| Routing | vue-router 4 (hash history — required for Tauri) |
| Token storage | @tauri-apps/plugin-store (encrypted native store) |
| Auth | Azure SSO via foosball-api + PKCE code exchange |
| Unit tests | Vitest 2 + @vue/test-utils 2 + jsdom 25 |
| e2e tests | Playwright |
| Language | TypeScript (strict) |

---

## Known Gaps (carry-forward to next sprint)

**CR-001 — `POST /connect/exchange`**: This endpoint is a cross-project dependency on the `foosball-api` team and is not yet implemented in the backend. In sprint-01 the frontend mocks it with `VITE_AUTH_MOCK=true`. Real end-to-end Azure SSO login on a physical device requires this endpoint to be deployed. See `docs/API.md` for the expected request/response contract.

**GAP-1 — `GET /users`**: The foosball-api does not expose a user search endpoint. `PlayerPicker` uses a cache-scan workaround (reads cached match data for previously-seen players). Player names in `MatchDetailView` fall back to "Giocatore N" for players not yet in the cache. Adding `GET /users` to the backend will resolve both issues.

---

## Branch Convention

| Branch | Purpose |
|--------|---------|
| `main` | Stable — merged sprint deliverables |
| `sprint-NN` | Active sprint work |

Pull requests from `sprint-NN` target `main` after QA and Architect review pass.
