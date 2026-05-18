---
id: spec-arch-001
type: spec
project: foosball-tauri
sprint: "01"
created_by: architect
created_at: 2026-05-18
status: approved
requires_decision: false
---

# Architecture — Foosball Tauri

## Overview

Frontend-only mobile app built on Tauri v2 (iOS + Android). Communicates with an
external REST API documented in `docs/api.yaml`. No backend is implemented in this
project. The Rust layer in `src-tauri/` provides only secure storage (token persistence)
and system browser integration (Azure SSO callback via deep link).

---

## Directory Structure

```
foosball-tauri/
├── src/
│   ├── main.ts                  # App bootstrap — Pinia, vue-query, router, PrimeVue
│   ├── App.vue                  # Root component — dark/light class management
│   ├── style.css                # CSS custom properties (design tokens)
│   ├── primevue-pt.ts           # Global PrimeVue pass-through config
│   ├── vite-env.d.ts            # Vite env type declarations
│   ├── api/
│   │   ├── client.ts            # Axios instance with 401 interceptor
│   │   ├── types.ts             # TypeScript types derived from docs/api.yaml
│   │   ├── auth.ts              # Auth API module (/auth/*, /connect)
│   │   ├── matches.ts           # Matches API module
│   │   ├── confirmations.ts     # Confirmations API module
│   │   ├── leaderboard.ts       # Leaderboard API module
│   │   ├── users.ts             # Users API module
│   │   └── admin.ts             # Admin API module
│   ├── stores/
│   │   ├── auth.ts              # Pinia: session state (user, tokens hydrated from storage)
│   │   ├── ui.ts                # Pinia: UI state (offline banner, loading flags)
│   │   └── theme.ts             # Pinia: theme (dark/light, persisted preference)
│   ├── composables/
│   │   ├── useMatches.ts        # useQuery: match list, single match
│   │   ├── useMatchMutations.ts # useMutation: create, update, delete match, add players
│   │   ├── useConfirmations.ts  # useQuery + useMutation: quorum status, confirm, cancel
│   │   ├── useLeaderboard.ts    # useQuery: user + pair leaderboard with time filter
│   │   ├── useUsers.ts          # useQuery: user list (for player picker search)
│   │   ├── useProfile.ts        # useQuery + useMutation: current user profile
│   │   ├── useAdmin.ts          # useMutation: override result, delete, audit log
│   │   ├── useAuth.ts           # Login flow, logout, token refresh orchestration
│   │   └── useNetwork.ts        # Network online/offline detection for offline banner
│   ├── router/
│   │   ├── index.ts             # Route definitions, guards
│   │   └── guards.ts            # Auth guard, admin guard
│   ├── layouts/
│   │   ├── AppLayout.vue        # Bottom nav + offline banner + toast portal
│   │   ├── AuthLayout.vue       # Centered card layout for /login
│   │   └── AdminLayout.vue      # App layout + admin badge header
│   ├── views/
│   │   ├── LoginView.vue        # /login
│   │   ├── HomeView.vue         # / (match list)
│   │   ├── MatchNewView.vue     # /matches/new (step 1: format)
│   │   ├── MatchPlayersView.vue # /matches/new/players (step 2)
│   │   ├── MatchDetailView.vue  # /matches/:id
│   │   ├── LeaderboardView.vue  # /leaderboard
│   │   ├── ProfileView.vue      # /profile
│   │   ├── AdminView.vue        # /admin (admin-only)
│   │   └── NotFoundView.vue     # * (404)
│   ├── components/
│   │   ├── MatchCard.vue
│   │   ├── PlayerSlot.vue
│   │   ├── Avatar.vue
│   │   ├── BottomNav.vue
│   │   ├── PageHeader.vue
│   │   ├── QuorumPanel.vue
│   │   ├── ScoreInput.vue
│   │   ├── MatchFormatSelector.vue
│   │   ├── PlayerPicker.vue     # Bottom sheet + search
│   │   ├── LeaderboardRow.vue
│   │   ├── TimeFilterChips.vue
│   │   ├── AdminOverrideDialog.vue
│   │   ├── AdminDeleteDialog.vue
│   │   ├── StatusBadge.vue
│   │   ├── OfflineBanner.vue
│   │   ├── EmptyState.vue
│   │   └── skeletons/
│   │       ├── SkeletonMatchCard.vue
│   │       ├── SkeletonLeaderboardRow.vue
│   │       └── SkeletonProfileHeader.vue
│   └── assets/
│       └── (svg icons, logo)
├── src-tauri/
│   ├── src/
│   │   ├── main.rs              # Thin passthrough (mobile entry point)
│   │   └── lib.rs               # Plugin registration, deep link handler
│   ├── capabilities/
│   │   └── default.json         # Permissions: core + store + opener
│   ├── Cargo.toml               # tauri, tauri-plugin-store, tauri-plugin-deep-link
│   └── tauri.conf.json          # App config, CSP, bundle
├── docs/
│   └── api.yaml                 # External API spec — READ-ONLY
├── references/
│   ├── frontend-stack.md
│   ├── security-stack.md
│   └── tauri-mobile-stack.md
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

---

## Stack Decisions

| Concern | Choice | Rationale |
|---------|--------|-----------|
| App shell | Tauri v2 | Mobile-first (iOS/Android); lightweight WebView wrapper |
| Frontend | Vue 3.5 + `<script setup lang="ts">` | Existing scaffold; Composition API; decision-001 |
| Build | Vite 6 | Fast HMR; Tauri integration |
| Client state | Pinia 3 | Auth session, theme preference, UI flags |
| Server state | @tanstack/vue-query | API cache, background refetch, loading/error states |
| UI components | PrimeVue (unstyled) + Tailwind PT | Complex widgets (Dialog, Listbox, Toast); design system via PT pass-through |
| Styling | TailwindCSS mobile-first | Design tokens from system.md; dark/light class strategy |
| HTTP | axios | Interceptor support for 401 → token refresh |
| Routing | vue-router 4 | `createWebHashHistory()` for Tauri (no server, no path rewriting) |
| Token storage | @tauri-apps/plugin-store | Encrypted persistent store; mobile-safe; decision-002 |
| Auth | Azure SSO → internal JWT | System browser for MSAL policy compliance; deep-link callback |
| Types | TypeScript strict | Types derived from `docs/api.yaml` schemas |

### Routing: Hash History
vue-router must use `createWebHashHistory()`, not `createWebHistory()`.
Tauri serves a static `index.html` — there is no server to handle path-based navigation.
Hash history (`#/`) works without server rewriting.

---

## Auth Flow — Flusso B (decision-005)

The original assumption that `GET /connect` redirects to the deep-link was incorrect.
The backend `foosball-api` returns HTTP 200 JSON from `/connect` — no redirect.
Flusso B (code exchange separate) was chosen by the user (decision-005, cr-001).

### Flusso B — Overview

```
1. App starts → useAuth composable checks tauri-plugin-store for tokens
   - No tokens → redirect to /login
   - Has tokens → hydrate auth Pinia store (GET /auth/me), user navigates normally

2. Login flow (LoginView) — Flusso B:
   a. User taps "Accedi con Microsoft"
   b. useAuth generates a PKCE pair:
      - codeVerifier: 43–128 random base64url chars (crypto.getRandomValues)
      - codeChallenge: base64url(SHA-256(ASCII(codeVerifier)))
      - codeVerifier stored in module-level memory ONLY (NOT in tauri-plugin-store)
   c. tauri-plugin-opener opens:
         ${VITE_API_BASE_URL}/auth/login?code_challenge=<cc>&code_challenge_method=S256
      in the system browser (MSAL policy compliance)
   d. User authenticates with Azure AD via the backend /auth/login flow
   e. Azure AD redirects to:  foosball://auth/callback?code=<code>&state=<state>
      (backend has registered foosball://auth/callback as redirect URI on Azure — cr-001)
   f. Tauri deep-link plugin catches the foosball:// URI;
      lib.rs emits 'auth-callback' Tauri event with the full callback URL to the frontend
   g. useAuth extracts `code` (and `state`) from the callback URL query params
   h. useAuth calls POST /connect/exchange with:
         { code: <code>, codeVerifier: <stored verifier> }
      → backend validates code + PKCE, calls Azure token endpoint, issues internal JWT
      → response: TokenPair { accessToken, refreshToken, expiresIn }
      (THIS ENDPOINT IS cr-001 — not in current docs/api.yaml; mocked in sprint-01)
   i. useAuth stores accessToken + refreshToken in tauri-plugin-store (auth.bin)
   j. Pinia auth store hydrated via GET /auth/me; navigate to /

3. Token refresh (interceptor in src/api/client.ts):
   - Any 401 response triggers the refresh interceptor
   - POST /auth/refresh with stored refreshToken
   - SUCCESS: store new tokens (rotation), retry original request
   - FAILURE (401 on refresh): clear tokens, navigate to /login, show toast "Sessione scaduta"
   - Parallel 401s: queue behind a single refresh (isRefreshing flag + subscriber array)

4. Logout:
   - POST /auth/logout with refreshToken
   - Clear tokens from tauri-plugin-store (both accessToken and refreshToken)
   - Reset Pinia auth store (user=null, isAuthenticated=false, isAdmin=false)
   - Navigate to /login
```

### POST /connect/exchange — Expected Contract (cr-001 — to be confirmed)

This endpoint does NOT exist in the current `docs/api.yaml`. It is a cross-project
dependency documented in cr-001 and must be implemented by the foosball-api team.

**Expected request**:
```
POST /connect/exchange
Content-Type: application/json
{ "code": "<authorization_code>", "codeVerifier": "<pkce_code_verifier>" }
```

**Expected response 200**:
```json
{ "accessToken": "...", "refreshToken": "...", "expiresIn": 900 }
```
Schema: same as `TokenPair` in `docs/api.yaml`.

**Expected error responses**: 400 (invalid code/verifier), 401 (code expired/already used).

**Sprint-01 mock**: `VITE_AUTH_MOCK=true` in `.env.test` causes `src/api/auth.ts`
`exchangeCode()` to return a static `TokenPair` fixture without making a real HTTP call.
This allows AUTH-1/AUTH-2/AUTH-3 to be implemented and tested in sprint-01 without the
backend endpoint being available.

### PKCE Implementation Notes

- PKCE is mandatory for the public client (no client secret on mobile)
- `codeVerifier` must be stored in memory only for the duration of one login attempt
- `codeVerifier` is discarded after successful or failed exchange
- `codeVerifier` must NEVER be written to `tauri-plugin-store` or `localStorage`
- If the user cancels/backs out before the callback fires, the verifier is garbage collected

### Auth Pinia Store (src/stores/auth.ts)
Holds: `user: UserProfile | null`, `isAuthenticated: boolean`, `isAdmin: boolean`
Does NOT hold tokens (tokens live in tauri-plugin-store only).
Hydrated on app init from `/auth/me` API call if tokens exist.

---

## State Management: Pinia vs TanStack Query

| Type of state | Where | Why |
|--------------|-------|-----|
| Authentication (user identity, isAdmin) | Pinia `auth.ts` | Long-lived client session state |
| Theme (dark/light) | Pinia `theme.ts` | UI preference, survives navigation |
| Offline/online banner visibility | Pinia `ui.ts` | Global UI flag |
| Match list | TanStack Query | Server data; cached, refetchable |
| Single match detail | TanStack Query | Server data; invalidated on mutation |
| Leaderboard (users + pairs) | TanStack Query | Server data; staleTime 5 min |
| User profile | TanStack Query | Server data; invalidated on PATCH |
| User search (player picker) | TanStack Query | Debounced search; short staleTime |
| Confirmation quorum | TanStack Query | Server data; optimistic update on confirm |
| Admin data | TanStack Query | Reuses same match query |

**Rule**: TanStack Query is the cache for all data that comes from the API.
Pinia is for pure client state that does not originate from the API
(exception: `auth.user` is derived from `/auth/me` and stored in Pinia
because it is needed synchronously by the router guard).

---

## API Client Layer (src/api/)

### client.ts — Axios Instance
```
baseURL: import.meta.env.VITE_API_BASE_URL
timeout: 10 000ms
interceptors.request: attach Authorization: Bearer <accessToken> from Pinia auth store
interceptors.response: 401 → token refresh flow (see Auth Flow step 3)
```

Error format from API: `{ error: { code, message, details } }`.
All API modules throw typed errors; composables catch and surface them.

### Per-resource modules
Each module (`matches.ts`, `leaderboard.ts`, etc.) exports typed async functions.
No business logic in these modules — only HTTP calls and type mapping.

### Types (src/api/types.ts)
One-to-one mapping with schemas in `docs/api.yaml`:
`UserProfile`, `MatchSummary`, `MatchDetail`, `MatchPlayer`, `MatchType`,
`MatchStatus`, `ConfirmationStatus`, `LeaderboardUserEntry`, `LeaderboardPairEntry`,
`AuditLogEntry`, `TokenPair`, `PaginationMeta`, `TimeFilter`, `ErrorResponse`

---

## Leaderboard — Derived Metrics (IMPORTANT)

**User decision (decision-003)**: leaderboard rows must show wins + games played + win rate.

**API capability analysis** (`docs/api.yaml`):
- `GET /leaderboard/users` returns `LeaderboardUserEntry` with fields: `rank`, `userId`,
  `displayName`, `wins`. There is NO `gamesPlayed` or `winRate` field.
- `GET /leaderboard/pairs` similarly returns only `wins`.

**Conclusion**: `gamesPlayed` and `winRate` are NOT provided by the API.
They must be derived client-side OR this is a known gap.

**Resolution for sprint-01**:
- Display `wins` from the API as-is.
- `gamesPlayed` and `winRate` CANNOT be computed from the leaderboard endpoint alone.
- The match list endpoint (`GET /matches`) supports `createdBy` filter but not
  "participated as player" filter. Computing games played for all users client-side
  would require fetching all confirmed matches (unbounded). This is NOT viable.
- **Action required**: this is flagged as a RISK in `review.md`.
  Options: (A) show wins only (implement now, request API change later),
  (B) show `--` placeholder for games/win-rate with tooltip "Coming soon".
  Frontend implements Option B (placeholder display) while API gap is escalated to PM.
- The leaderboard row component is designed to accept optional `gamesPlayed` and
  `winRate` props (nullable) so it can be filled in when the API adds those fields.

---

## Router Configuration

```ts
// src/router/index.ts
createRouter({
  history: createWebHashHistory(),  // REQUIRED for Tauri
  routes: [
    { path: '/login', component: LoginView, meta: { public: true } },
    {
      path: '/',
      component: AppLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', component: HomeView },
        { path: 'matches/new', component: MatchNewView },
        { path: 'matches/new/players', component: MatchPlayersView },
        { path: 'matches/:id', component: MatchDetailView },
        { path: 'leaderboard', component: LeaderboardView },
        { path: 'profile', component: ProfileView },
        { path: 'admin', component: AdminView, meta: { requiresAdmin: true } },
      ]
    },
    { path: '/:pathMatch(.*)*', component: NotFoundView },
  ]
})
```

### Navigation Guards (src/router/guards.ts)
1. `beforeEach`: if route requires auth and `!authStore.isAuthenticated` → redirect `/login`
2. `beforeEach`: if route requires admin and `!authStore.isAdmin` → redirect `/`
3. Guard reads from Pinia auth store (synchronous check — store hydrated at app init)

---

## PrimeVue Configuration

```ts
// src/main.ts
app.use(PrimeVue, {
  unstyled: true,    // No default theme
  pt: ptConfig,      // Global pass-through from src/primevue-pt.ts
})
```

No `@primeuix/themes` preset is imported. All styling comes from Tailwind utility
classes in `ptConfig`. See `designer/system.md` for the full pass-through spec.

---

## Dark / Light Theme

- Tailwind `darkMode: 'class'` strategy
- HTML element gets `class="dark"` when dark mode is active
- Theme state in Pinia `theme.ts`: `mode: 'dark' | 'light' | 'system'`
- `App.vue` `watch`es theme store and updates `document.documentElement.classList`
- Default: follows `prefers-color-scheme` media query (`mode: 'system'`)
- Override: stored in tauri-plugin-store as `'theme'` key; persists across restarts

---

## Offline Handling

- `useNetwork.ts` composable: listens to `window.navigator.onLine` and `online`/`offline`
  events; updates `ui.ts` Pinia store `isOffline: boolean`
- `AppLayout.vue` shows `OfflineBanner` when `isOffline` is true
- TanStack Query: `networkMode: 'online'` (default) — queries/mutations pause when offline;
  they retry automatically when the device comes back online
- Error toast shown when user attempts a mutation while offline

---

## Security Spec

### Token handling
- `accessToken` stored in `tauri-plugin-store` (`auth.bin`, encrypted)
- `refreshToken` stored in `tauri-plugin-store` (`auth.bin`, encrypted)
- Token refresh uses a queue to avoid parallel refresh races (see `client.ts`)
- On logout: both tokens deleted from store + POST /auth/logout called
- Access token passed as `Authorization: Bearer` header by axios interceptor

### Input validation (client-side, before API call)
- `displayName`: string, trimmed, 1–255 chars
- `scoreA`, `scoreB`: integer 0–20 (UX cap; API allows 0–255)
- `matchType`: enum `["1v1", "2v2", "4v4"]`
- `players[].userId`: integer > 0
- Admin reason: max 1000 chars

### Admin route guard
- `/admin` and all admin mutations check `authStore.isAdmin` (sourced from `/auth/me`)
- `isAdmin` is read-only from the API; never derived from local state

### No `v-html`
User-supplied strings (displayName, etc.) are rendered with text interpolation only.
`v-html` is not used anywhere.

### CSP (tauri.conf.json)
```
"default-src 'self'; connect-src https://[API_BASE_DOMAIN]; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com"
```

### Secrets
- API base URL: `VITE_API_BASE_URL` environment variable (`.env.local`, not committed)
- No secrets in source code

---

## Performance Spec

### TanStack Query staleTime
| Query | staleTime |
|-------|-----------|
| Match list (home) | 30 seconds |
| Match detail | 15 seconds |
| Leaderboard | 5 minutes |
| User profile (me) | 5 minutes |
| User search (player picker) | 10 seconds |
| Confirmation status | 10 seconds |
| Admin match list | 0 (always fresh) |

### Bundle optimization
- Lazy-load all route views with `defineAsyncComponent` or dynamic `import()`
- Admin view only loaded for admin users (lazy route component)
- Target: main bundle < 200 KB gzip (excluding fonts and vendor)
- PrimeVue: import only used components (no global barrel import of full library)

### Pagination
- Match list: cursor-based pagination via `nextCursor` from API
- Leaderboard: limit=20 default; no pagination needed (scoreboard is short)
- "Load more" button on home match list (not infinite scroll — avoids layout shift on mobile)

### Fonts
- Sora + Nunito Sans loaded from Google Fonts via `index.html` `<link rel="preconnect">`
- Font-display: swap to prevent FOIT

---

## Error Handling Spec

### API errors
- All API errors from the external API have shape: `{ error: { code, message, details } }`
- Axios interceptor normalizes axios errors to a typed `ApiError` class
- Composables surface errors via TanStack Query `isError` + `error.message`
- Components display error using `<Toast>` with translated message (see `components.md` for code→message mapping)
- Never display raw `error.code` to the user

### Network error
- Network timeout or offline: show warning toast "Sei offline. Riprova quando sei online."
- TanStack Query retries failed queries 3 times with exponential backoff (default)
- Mutations: 0 retries (user-initiated actions should not auto-retry)

### 401 interception
- Single retry after token refresh; if refresh fails → logout + toast "Sessione scaduta"
- Parallel 401s queued behind a single refresh (not multiple refresh calls)

### Error boundary
- `App.vue` wraps router-view in Vue `errorCaptured` hook for uncaught render errors
- Displays a full-page error state with "Ricarica l'app" button

### Logging
- Development: `console.error` for API errors
- Production: no remote logging (out of scope for sprint-01); structured log calls
  are wrapped in a `logger.ts` utility so logging provider can be added later

---

## Testing

### Test framework
- **Unit tests**: Vitest + @vue/test-utils + jsdom
- **e2e tests**: Playwright (browser-based, not Tauri WebDriver — simpler setup)

### Dependencies
```json
"devDependencies": {
  "vitest": "^2",
  "@vue/test-utils": "^2",
  "jsdom": "^25",
  "@pinia/testing": "^0.1",
  "playwright": "^1"
}
```

### Test script (package.json)
```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test"
}
```

### vitest.config.ts
```ts
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
  },
})
```

### Test directory structure
```
src/
├── __tests__/
│   ├── setup.ts              # global mocks (tauri api, store)
│   ├── components/
│   │   ├── MatchCard.spec.ts
│   │   ├── QuorumPanel.spec.ts
│   │   └── ScoreInput.spec.ts
│   ├── composables/
│   │   ├── useAuth.spec.ts
│   │   ├── useMatches.spec.ts
│   │   └── useLeaderboard.spec.ts
│   └── stores/
│       ├── auth.spec.ts
│       └── theme.spec.ts
tests/
└── e2e/
    ├── login.spec.ts
    ├── create-match.spec.ts
    └── leaderboard.spec.ts
```

### Naming conventions
- Unit test files: `ComponentName.spec.ts` (components), `useHookName.spec.ts` (composables)
- e2e test files: `flow-name.spec.ts`

### Mock strategy
- Tauri plugin APIs (`@tauri-apps/plugin-store`, `@tauri-apps/api/core`) mocked in `setup.ts`
- Pinia stores: `createTestingPinia()` from `@pinia/testing`
- API calls: `vi.mock('../../api/matches')` per test file
- TanStack Query: wrap component in `<VueQueryDevtools>` + `QueryClientProvider` in tests

### Critical test targets (sprint-01)
- Auth store: hydration from storage, token refresh, logout
- Token refresh interceptor: 401 → refresh → retry; 401 on refresh → logout
- QuorumPanel: correct display of confirmed/pending avatars; button visibility
- MatchCard: all status variants render correctly
- Router guards: unauthenticated redirect to /login; non-admin redirect from /admin

---

## Tauri Configuration Notes

### tauri.conf.json changes required
- `productName`: `"Foosball Aziendale"`
- `identifier`: `"com.foosball.app"`
- `app.windows[0]`: `width: 390, height: 844` (iPhone 14 portrait for dev)
- `app.security.csp`: set explicitly (see Security Spec above)
- `bundle.targets`: mobile targets (iOS + Android)
- `plugins.deep-link.mobile`: `[{ "scheme": "foosball", "host": "auth" }]`

### Rust dependencies (Cargo.toml)
```toml
[dependencies]
tauri = { version = "2", features = [] }
tauri-plugin-store = "2"
tauri-plugin-deep-link = "2"
tauri-plugin-opener = "2"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

### lib.rs responsibilities
- Register plugins: `tauri_plugin_store`, `tauri_plugin_deep_link`, `tauri_plugin_opener`
- Register deep link handler: emit `'auth-callback'` Tauri event with callback URL to frontend
- No custom `#[tauri::command]` needed (all business logic is in Vue frontend)

---

## Dependency Spec

### dependencies (runtime — shipped in app bundle)
```json
{
  "vue": "^3.5",
  "@tauri-apps/api": "^2",
  "@tauri-apps/plugin-store": "^2",
  "@tauri-apps/plugin-opener": "^2",
  "@tauri-apps/plugin-deep-link": "^2",
  "pinia": "^3",
  "@tanstack/vue-query": "^5",
  "vue-router": "^4",
  "primevue": "^4",
  "axios": "^1"
}
```

### devDependencies (build + test only)
```json
{
  "@tauri-apps/cli": "^2",
  "@vitejs/plugin-vue": "^5",
  "vite": "^6",
  "typescript": "~5.6",
  "vue-tsc": "^2",
  "tailwindcss": "^3",
  "autoprefixer": "^10",
  "postcss": "^8",
  "unplugin-vue-components": "^0.27",
  "@primevue/auto-import-resolver": "^4",
  "vitest": "^2",
  "@vue/test-utils": "^2",
  "jsdom": "^25",
  "@pinia/testing": "^0.1",
  "playwright": "^1"
}
```

**Note**: `primevue` is a runtime dependency (component library rendered in the app).
`pinia`, `vue-router`, `axios`, `@tanstack/vue-query` are all runtime dependencies.

---

## README Structure (for docs phase)

When docs mode runs, `README.md` should include:
1. Project description (Foosball Aziendale — mobile app for registering foosball matches)
2. Prerequisites: Node 20+, Rust toolchain, Android Studio (for Android), Xcode (for iOS)
3. Getting started: `npm install`, `npm run dev`, `npm run tauri dev`
4. Project structure (directory tree from this document)
5. Features: match creation, player management, confirmation quorum, leaderboard, admin
6. Tech stack: from this document
7. Environment variables: `VITE_API_BASE_URL`
8. Mobile build instructions: `cargo tauri android dev`, `cargo tauri ios dev`
9. Branch convention
