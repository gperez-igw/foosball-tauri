---
id: test-plan-001
type: test-plan
project: foosball-tauri
sprint: "01"
team: team-01
created_by: qa
created_at: 2026-05-18
status: ready
requires_decision: false
---

# Test Plan — Sprint 01

## Overview

Frontend-only Vue 3 + Tauri v2 app.
Unit tests: Vitest + @vue/test-utils + jsdom + @pinia/testing.
e2e tests: Playwright (browser-based, not Tauri WebDriver).
Auth tests run with `VITE_AUTH_MOCK=true` — no real Azure SSO call.

## How to Run

```bash
# Unit tests (critical gate)
npm test                # runs: vitest run

# Unit tests watch mode
npm run test:watch      # runs: vitest

# e2e tests
npm run test:e2e        # runs: playwright test
```

## Milestone PASS Definition

Sprint-01 QA is PASS when ALL of the following are true:

1. `npm test` exits 0 — all critical unit test files pass (see TEST-1 table below).
2. `npm run test:e2e` exits 0 for the three mandatory e2e flows (login, create-match, leaderboard).
3. No test file in the critical list is missing (missing file = fail, not skip).
4. Zero blocking bugs open in `shared/bugs.md`.

---

## Test Configuration

**vitest.config.ts** (expected per architecture.md):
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

**setup.ts** global mocks (required):
- `@tauri-apps/plugin-store` — mock `load`, `get`, `set`, `delete`
- `@tauri-apps/api/core` — mock `listen`, `emit`
- `@tauri-apps/plugin-opener` — mock `openUrl`
- `@tauri-apps/plugin-deep-link` — mock deep link handler

**Pinia in tests**: use `createTestingPinia()` from `@pinia/testing` per component.
**TanStack Query in tests**: wrap in `VueQueryPlugin` with a fresh `QueryClient`.
**API mocks**: `vi.mock('../../api/<module>')` per test file — never real HTTP calls.

---

## Milestone 1 — Fondamenta & Auth

### SETUP-1 — Tauri v2 Mobile Build

**Type**: config-verification (not Vitest — checked at build time)
**File**: manual / CI verification

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| S1-1 | `tauri.conf.json` loaded | file is parsed | `productName` = `"Foosball Aziendale"` AND `identifier` = `"com.foosball.app"` | Values match exactly |
| S1-2 | `tauri.conf.json` loaded | `plugins.deep-link.mobile` is inspected | Contains `{ scheme: "foosball", host: "auth" }` | Object present with correct values |
| S1-3 | Project scaffold exists | `npm run tauri android build --debug` executes | Process exits 0; APK artifact in `src-tauri/gen/android/` | Exit code 0, file present |

**Note**: S1-3 is a build-time check — run manually or in CI, not via Vitest.

---

### SETUP-2 — TailwindCSS + Theme

**Type**: unit
**File**: `src/__tests__/stores/theme.spec.ts`

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| S2-1 | Theme store, `mode: 'system'`, OS prefers dark (mock `matchMedia`) | `initTheme()` called | `document.documentElement.classList` contains `'dark'` | classList has `dark` |
| S2-2 | Theme store, `mode: 'system'` | `setMode('light')` called | `document.documentElement.classList` does NOT contain `'dark'` | classList lacks `dark` |
| S2-3 | Theme store | `setMode('dark')` called | `tauri-plugin-store` mock receives write with key `'theme'` and value `'dark'` | Mock called with correct args |
| S2-4 | Theme store | `initTheme()` called; `tauri-plugin-store` returns `'light'` | `mode` = `'light'`; classList lacks `'dark'` | State and DOM correct |

**Also verify** (structural, in same spec file or separate):
- `tailwind.config.js` extends colors with teal-500 `#179e8a`, amber-500 `#d4880a`, neutral tokens (checked via `fs.readFileSync` or import).

---

### SETUP-3 — Dependency Integration

**Type**: unit
**File**: `src/__tests__/setup-integration.spec.ts`

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| S3-1 | `src/main.ts` app mounted in test environment | App mounts | `usePinia()` returns non-null instance | Not null/undefined |
| S3-2 | App mounted | App mounts | `useQueryClient()` returns non-null QueryClient | Not null/undefined |
| S3-3 | App mounted | App mounts | `useRouter()` resolves to vue-router instance with hash history | `router.options.history` is hash-based |

---

### AUTH-1 — Login Flusso B (Azure SSO)

**Type**: unit + e2e
**Unit file**: `src/__tests__/composables/useAuth.spec.ts`
**e2e file**: `tests/e2e/login.spec.ts`

#### Unit tests

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| A1-1 | `useAuth()` with `plugin-opener` mocked, Tauri event listener mocked | `login()` called | `plugin-opener.open()` called with URL starting with `${VITE_API_BASE_URL}/auth/login` | Mock call verified |
| A1-2 | Same setup | `login()` called | URL passed to opener contains `code_challenge` param AND `code_challenge_method=S256` | PKCE params present in URL |
| A1-3 | `login()` was called and browser opened | `'auth-callback'` Tauri event fires with URL `foosball://auth/callback?code=abc123&state=xyz` | `POST /connect/exchange` called with `{ code: 'abc123', codeVerifier: <stored> }` | API mock called with correct body |
| A1-4 | `POST /connect/exchange` mock returns `{ accessToken: 'at', refreshToken: 'rt', expiresIn: 900 }` | Response received | `tauri-plugin-store` mock receives write for `accessToken: 'at'` AND `refreshToken: 'rt'` | Both tokens stored |
| A1-5 | Same setup | Response received | `GET /auth/me` called | API mock for `/auth/me` called |
| A1-6 | Same setup | Response received | `router.push('/')` called | Router mock called with `'/'` |
| A1-7 | `POST /connect/exchange` mock returns 401 | Exchange fails | `isLoggingIn.value` = false | Ref is false |
| A1-8 | Same error setup | Exchange fails | `loginError.value` is non-empty string | Non-null, non-empty |
| A1-9 | Same error setup | Exchange fails | No `router.push` called | Router mock NOT called |
| A1-10 | `login()` called | `tauri-plugin-store` mock inspected | No write call with key matching `codeVerifier` | PKCE verifier not persisted |

#### e2e test (VITE_AUTH_MOCK=true)

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| A1-E1 | App running with `VITE_AUTH_MOCK=true` | User taps "Accedi con Microsoft" | Login button shows loading state (`aria-busy="true"` or spinner visible) | Loading state rendered |
| A1-E2 | Loading state active | Mock deep-link callback fires automatically | App navigates to `/` (HomeView) | URL contains `#/` (hash history) |

---

### AUTH-2 — JWT Secure Storage

**Type**: unit
**File**: `src/__tests__/stores/auth.spec.ts`

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| A2-1 | `tauri-plugin-store` mock: valid `accessToken` + `refreshToken`; `GET /auth/me` returns UserProfile | `authStore.hydrate()` called | `authStore.isAuthenticated` = true | Reactive ref is true |
| A2-2 | Same setup | `hydrate()` called | `authStore.user.email` matches mock UserProfile email | Email matches |
| A2-3 | `tauri-plugin-store` mock empty | `authStore.hydrate()` called | `authStore.isAuthenticated` = false | Ref is false |
| A2-4 | Same empty setup | `hydrate()` called | `authStore.user` = null | Ref is null |
| A2-5 | `GET /auth/me` returns `{ ...user, isAdmin: true }` | `hydrate()` called | `authStore.isAdmin` = true | Ref is true |
| A2-6 | Any auth flow completes | `window.localStorage` inspected | No key containing `token`, `access`, or `refresh` | Zero matching keys |

---

### AUTH-3 — Interceptor + Token Refresh

**Type**: unit + e2e
**Unit file**: `src/__tests__/composables/useAuth.spec.ts` (refresh section)
**e2e file**: `tests/e2e/token-refresh.spec.ts` (optional, nice-to-have)

#### Unit tests

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| A3-1 | API call returns 401; `tauri-plugin-store` has valid `refreshToken` | Axios interceptor catches 401 | `POST /auth/refresh` called with `{ refreshToken }` in body | Mock called with correct body |
| A3-2 | `POST /auth/refresh` returns new `TokenPair` | Refresh succeeds | Original request retried with new `accessToken` | Original request mock called again |
| A3-3 | Same success | Refresh succeeds | `tauri-plugin-store` mock receives updated `accessToken` AND `refreshToken` | Both writes observed |
| A3-4 | `POST /auth/refresh` returns 401 | Refresh fails | `tauri-plugin-store` cleared of `accessToken` and `refreshToken` | Store clear/delete calls observed |
| A3-5 | Same refresh-fail | Refresh fails | `authStore.user` becomes null | Store state null |
| A3-6 | Same refresh-fail | Refresh fails | `router.push('/login')` called | Router mock called with `/login` |
| A3-7 | Three concurrent API calls all return 401 simultaneously | Interceptor handles all three | `POST /auth/refresh` called exactly once | Mock call count = 1 |
| A3-8 | Same parallel scenario | After single refresh | All three original requests retried | Each original request mock retried once |

#### e2e test (optional — nice-to-have)

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| A3-E1 | App authenticated with `VITE_AUTH_MOCK=true` | API mock returns 401 once, then 200 | User does NOT see login redirect; page content loads normally | No navigation to `/login`; content visible |

---

### NAV-1 — Bottom Navigation

**Type**: unit
**File**: `src/__tests__/components/BottomNav.spec.ts`

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| N1-1 | `BottomNav` mounted; `currentRoute.path = '/'` | Rendered | Home tab has `aria-current="page"` | Attribute present on Home tab only |
| N1-2 | Same | Rendered | No other tabs have `aria-current="page"` | Other tabs lack attribute |
| N1-3 | `authStore.isAdmin = false` | `BottomNav` rendered | No tab with `to="/admin"` visible | Admin tab absent from DOM |
| N1-4 | `authStore.isAdmin = true` | `BottomNav` rendered | Tab with `to="/admin"` visible | Admin tab present in DOM |
| N1-5 | Any rendered tab item | Bounding rect measured | height >= 48px AND width >= 48px | Both dimensions satisfy minimum tap target |
| N1-6 | `BottomNav` rendered | Center FAB button inspected | Has `bg-amber-500` class (or equivalent CSS variable) | Class present |
| N1-7 | `BottomNav` rendered | Accessibility tree inspected | `<nav aria-label="Navigazione principale">` present | aria-label found on nav element |

---

## Milestone 2 — Flussi Utente, Admin, Test

### MATCH-1 — Selezione Formato

**Type**: unit + e2e
**Unit file**: `src/__tests__/components/MatchFormatSelector.spec.ts`
**e2e file**: `tests/e2e/create-match.spec.ts`

#### Unit tests

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| M1-1 | `MatchFormatSelector` mounted with `modelValue="2v2"` | Rendered | `2v2` tile has `aria-checked="true"` | Attribute is `"true"` |
| M1-2 | Same | Rendered | `1v1` and `4v4` tiles have `aria-checked="false"` | Both attributes are `"false"` |
| M1-3 | `MatchFormatSelector` rendered | User taps `1v1` tile | `emit('update:modelValue', '1v1')` fires | Emit spy called with `'1v1'` |
| M1-4 | Focus on `2v2` tile | ArrowRight pressed | Focus moves to `4v4` tile | `document.activeElement` is `4v4` tile |

#### e2e test

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| M1-E1 | Authenticated user on `/matches/new` | User taps `1v1` tile | `1v1` tile shows teal selected border | CSS class or style indicating selection |
| M1-E2 | `1v1` selected | User taps "Continua" | Route changes to `/matches/new/players?format=1v1` | URL hash contains `/matches/new/players` and `format=1v1` |

---

### MATCH-2 — Aggiunta Giocatori

**Type**: unit
**Files**: `src/__tests__/components/PlayerSlot.spec.ts`, `src/__tests__/components/PlayerPicker.spec.ts`

#### PlayerSlot tests

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| M2-1 | `PlayerSlot` with `user=null` | Rendered | `+` icon and "Aggiungi" label shown | Both elements in DOM |
| M2-2 | Same | Rendered | `aria-label` contains "Slot vuoto" | aria-label substring match |
| M2-3 | `PlayerSlot` with `user={ id: 1, displayName: 'Mario Rossi' }` | Rendered | Avatar rendered with displayName "Mario Rossi" | Text "Mario Rossi" visible |
| M2-4 | Filled slot | Rendered | `aria-label` contains "Mario Rossi" | aria-label substring match |
| M2-5 | `PlayerSlot` not readonly | Tapped | `emit('click')` fires | Emit spy called |
| M2-6 | `PlayerSlot` with `readonly=true` | Tapped | `emit('click')` does NOT fire | Emit spy not called |

#### PlayerPicker tests

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| M2-7 | `PlayerPicker` with `visible=true` | User types "Mario" in search input | `useUsers` called with debounced query `'Mario'` | Mock composable receives correct query |
| M2-8 | `PlayerPicker` with list of users | User taps a user row | `emit('select', user)` fires AND `emit('close')` fires | Both emits observed |

---

### MATCH-3 — Inserimento Risultato

**Type**: unit + e2e
**Unit file**: `src/__tests__/components/ScoreInput.spec.ts`
**e2e file**: `tests/e2e/create-match.spec.ts` (shared with MATCH-1)

#### Unit tests

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| M3-1 | `ScoreInput` with `scoreA=5, scoreB=3` | `+` button for scoreA tapped | `emit('update:scoreA', 6)` fires | Emit with value 6 |
| M3-2 | `ScoreInput` with `scoreA=0` | `-` button tapped | `emit('update:scoreA')` NOT fired OR fires with value `0` (not `-1`) | No negative value emitted |
| M3-3 | `ScoreInput` with `scoreA=20` | `+` button tapped | `emit('update:scoreA')` NOT fired OR fires with value `20` (not `21`) | No value > 20 emitted |
| M3-4 | `ScoreInput` with `optional=true` and both scores null | Rendered | No validation error shown | No error element in DOM |
| M3-5 | `MatchPlayersView` with score A=5, B=3 entered | "Crea Partita" tapped | `POST /matches/:id/result` called with `{ scoreA: 5, scoreB: 3 }` | API mock called with correct payload |
| M3-6 | `MatchPlayersView` with no score (optional=true) | "Crea Partita" tapped | `POST /matches/:id/result` NOT called | API mock not called |
| M3-7 | Same no-score case | "Crea Partita" tapped | `POST /matches` succeeds and redirects to match detail | Router push called; match created |

#### e2e test

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| M3-E1 | User on `/matches/new/players?format=2v2` | User enters score A=5, B=3 AND taps "Crea Partita" | `POST /matches` called AND `POST /matches/:id/result` called with `{ scoreA: 5, scoreB: 3 }` | Both API calls intercepted |

---

### MATCH-4 — Conferma Risultato (quorum)

**Type**: unit + e2e
**Unit file**: `src/__tests__/components/QuorumPanel.spec.ts`
**e2e file**: `tests/e2e/confirm-match.spec.ts` (optional, nice-to-have)

#### Unit tests

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| M4-1 | `QuorumPanel` with `status.confirmedCount=2, quorumRequired=3` | Rendered | Progress bar width approx 67% | Style `width` between 65% and 68% |
| M4-2 | Same | Rendered | `aria-valuenow="2"` AND `aria-valuemax="3"` on progressbar | Both attributes correct |
| M4-3 | `QuorumPanel` with `currentUserId=1`; `status.confirmations` does NOT include userId 1 | Rendered | "Conferma Risultato" button visible | Button element in DOM |
| M4-4 | `QuorumPanel` with `currentUserId=1`; `status.confirmations` INCLUDES userId 1 | Rendered | "Conferma Risultato" button NOT visible | Button absent |
| M4-5 | Same confirmed user | Rendered | "Hai confermato" success badge visible | Badge element present |
| M4-6 | `QuorumPanel` with `currentUserId=99` (not in `matchPlayers`) | Rendered | "Conferma Risultato" button NOT visible | Button absent |
| M4-7 | "Conferma Risultato" button visible | Tapped | `emit('confirm')` fires | Emit spy called |
| M4-8 | `status.quorumReached=true` | Rendered | "Quorum raggiunto" badge visible | Badge in DOM |

#### e2e test (optional)

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| M4-E1 | Authenticated player on `/matches/:id` with `status=awaiting_confirmation` | User taps "Conferma Risultato" | `POST /matches/:id/confirmations` called | API call intercepted |
| M4-E2 | After confirm call | Response received | Button replaced by "Hai confermato" badge | Button gone; badge visible |
| M4-E3 | Mock returns `quorumReached: true` | Quorum reached | Success toast "Partita confermata!" appears | Toast visible |

---

### LB-1 / LB-2 — Leaderboard

**Type**: unit + e2e
**Unit files**: `src/__tests__/components/LeaderboardRow.spec.ts`, `src/__tests__/composables/useLeaderboard.spec.ts`
**e2e file**: `tests/e2e/leaderboard.spec.ts`

#### LeaderboardRow unit tests

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| LB-1 | `LeaderboardRow` with `wins=12, gamesPlayed=null, winRate=null` | Rendered | "12 vinte" visible | Text found in DOM |
| LB-2 | `LeaderboardRow` with `gamesPlayed=null` | Rendered | `--` visible for gamesPlayed column | Text `--` found |
| LB-3 | Same | Rendered | Tooltip or `aria-describedby` referencing "Dato non disponibile" present | Tooltip attribute or element present |
| LB-4 | `LeaderboardRow` with `winRate=null` | Rendered | `--` visible for winRate column | Text `--` found |
| LB-5 | `LeaderboardRow` with `gamesPlayed=20, winRate=0.6` | Rendered | "20 partite" visible AND "60%" visible (not `--`) | Both values rendered |
| LB-6 | `LeaderboardRow` with `rank=1` | Rendered | Rank number has `text-teal-500` class | Class present |
| LB-7 | `LeaderboardRow` with `rank=4` | Rendered | Rank number has `text-neutral-300` class | Class present |
| LB-8 | `LeaderboardRow` with `isCurrentUser=true` | Rendered | Row has `bg-teal-50` class (or dark equivalent) | Class present |

#### useLeaderboard composable unit tests

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| LB-9 | `useLeaderboard()` initialized | `activeFilter` changes from `'total'` to `'week'` | Query key `['leaderboard', 'users', 'week']` fetched | TanStack Query mock sees new key |
| LB-10 | Same | After filter change | Previous `'total'` query still in cache | Cache not cleared for `'total'` key |

#### e2e test

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| LB-E1 | Authenticated user navigates to `/leaderboard` | Page loads | 6 skeleton rows shown initially | 6 skeleton elements visible |
| LB-E2 | After loading | Data arrives | Leaderboard rows replace skeletons | Real rows replace skeletons |
| LB-E3 | Rows rendered | Each row inspected | Wins value shown; `--` shown for both extra metrics (gamesPlayed and winRate) | Wins present; two `--` per row |
| LB-E4 | Leaderboard loaded | User taps "Mese" chip | New leaderboard data fetched | Network request to `/leaderboard/users?filter=month` intercepted |

---

### PROFILE-1 / PROFILE-2 — Profilo

**Type**: unit
**File**: `src/__tests__/views/ProfileView.spec.ts`

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| P-1 | `ProfileView` mounted; `useProfile()` mocked to `isLoading=true` | Rendered | `SkeletonProfileHeader` visible | Skeleton element in DOM |
| P-2 | `useProfile()` returns `{ id:1, displayName:'Mario Rossi', email:'m@c.com', isAdmin:false }` | Rendered | "Mario Rossi" heading visible AND "m@c.com" visible | Both text nodes found |
| P-3 | Same non-admin | Rendered | Admin badge NOT visible | No badge with "Admin" label |
| P-4 | `authStore.isAdmin=true` | `ProfileView` rendered | Admin badge (StatusBadge) visible | Badge element in DOM |
| P-5 | `displayNameInput` has value `"Mario R."` | "Salva modifiche" tapped | `updateProfile('Mario R.')` called | Composable mock called with correct arg |
| P-6 | `displayNameInput` has value `"A"` (1 char, below min 2) | "Salva modifiche" tapped | `updateProfile()` NOT called AND inline error shown | Mock not called; error element present |
| P-7 | "Esci dall'account" tapped → dialog appears | User taps "Esci" | `authStore.logout()` called | Store action mock called |
| P-8 | `themeStore.mode = 'system'` | Toggle activated once | `themeStore.mode` changes to `'light'` | Mode ref equals `'light'` |
| P-9 | `themeStore.mode = 'light'` | Toggle activated again | `themeStore.mode` changes to `'dark'` | Mode ref equals `'dark'` |

---

### ADMIN-1 / ADMIN-2 — Admin UI

**Type**: unit
**Files**: `src/__tests__/components/AdminOverrideDialog.spec.ts`, `src/__tests__/components/AdminDeleteDialog.spec.ts`, `src/__tests__/views/AdminView.spec.ts`

#### AdminOverrideDialog

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| AD-1 | `AdminOverrideDialog` mounted with `match.scoreA=5, match.scoreB=3`; `visible=true` | Dialog opened | `ScoreInput` shows scoreA=5 and scoreB=3 | Both values rendered |
| AD-2 | Dialog visible; scores changed to A=6, B=3 | "Salva" tapped | `emit('save', { matchId: match.id, scoreA: 6, scoreB: 3 })` fires | Emit spy called with correct payload |

#### AdminDeleteDialog

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| AD-3 | `AdminDeleteDialog` with `matchId=42` | "Elimina" tapped | `emit('confirm', 42)` fires | Emit spy called with 42 |
| AD-4 | `AdminDeleteDialog` visible | "Annulla" tapped | `emit('confirm')` does NOT fire AND `emit('update:visible', false)` fires | Confirm emit absent; visible-false emit present |

#### AdminView

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| AD-5 | `authStore.isAdmin=false` | User navigates to `/admin` | Router redirects to `/` | Route is `/` after navigation |
| AD-6 | `AdminView` mounted with `authStore.isAdmin=true` | Component mounts | `GET /matches` called with staleTime 0 (re-fetched on mount) | API mock called; no stale-time cache skip |
| AD-7 | `authStore.isAdmin=true` | `BottomNav` rendered | Admin tab (icon="shield", to="/admin") visible | Admin tab in DOM |

---

### ERR-1 — Gestione Errori API

**Type**: unit
**File**: `src/__tests__/composables/useMatches.spec.ts` (error handling section)

| # | Given | When | Then | Pass criterion |
|---|-------|------|------|---------------|
| E-1 | `POST /matches/:id/confirmations` returns 409 with `code: 'MATCH_ALREADY_CONFIRMED'` | `confirmMatch()` called | `useToast().add()` called with `severity: 'error'` | Toast mock called |
| E-2 | Same | Same | Toast message = "Partita già confermata. Non puoi modificarla." | Message string matches exactly |
| E-3 | `POST /matches/:id/result` returns 400 with `code: 'INSUFFICIENT_PLAYERS'` | `submitResult()` called | Toast message = "Aggiungi tutti i giocatori prima di procedere." | Message string matches exactly |
| E-4 | Any API call returns 500 | Error received | Toast message = "Errore del server. Riprova tra poco." | Message string matches exactly |
| E-5 | `useNetwork` detects `navigator.onLine = false` | Mutation attempted | Toast shows "Connessione assente. Riprova quando sei online." | Message string matches exactly |
| E-6 | Any API error | Toast message rendered | Message text does NOT contain the raw error code string (e.g., `MATCH_ALREADY_CONFIRMED`) | Code string absent from toast message |

---

## TEST-1 — Critical Unit Test Files (Milestone PASS Gate)

All files below MUST exist and ALL their tests MUST pass for sprint-01 QA approval.

| Test file | Covers | Test IDs in this plan |
|-----------|--------|-----------------------|
| `src/__tests__/stores/auth.spec.ts` | Store hydration, token handling, admin flag | A2-1 through A2-6 |
| `src/__tests__/stores/theme.spec.ts` | Dark/light/system modes, persistence | S2-1 through S2-4 |
| `src/__tests__/composables/useAuth.spec.ts` | Login flusso B, PKCE, token storage, refresh, logout | A1-1 through A1-10, A3-1 through A3-8 |
| `src/__tests__/composables/useLeaderboard.spec.ts` | Filter change, cache keys | LB-9, LB-10 |
| `src/__tests__/components/MatchCard.spec.ts` | All 5 status variants, admin variant | (component renders all MatchStatus enum values) |
| `src/__tests__/components/QuorumPanel.spec.ts` | Confirm/confirmed/quorum-reached states | M4-1 through M4-8 |
| `src/__tests__/components/ScoreInput.spec.ts` | Increment/decrement/caps/optional mode | M3-1 through M3-4 |
| `src/__tests__/components/LeaderboardRow.spec.ts` | Wins display, `--` placeholders, tooltip | LB-1 through LB-8 |
| `src/__tests__/components/BottomNav.spec.ts` | Active tab, admin tab visibility, tap targets | N1-1 through N1-7 |

### Additional test files (nice-to-have for sprint-01)

| Test file | Covers | Test IDs in this plan |
|-----------|--------|-----------------------|
| `src/__tests__/components/PlayerSlot.spec.ts` | Slot empty/filled/readonly states | M2-1 through M2-6 |
| `src/__tests__/components/PlayerPicker.spec.ts` | Search and selection | M2-7, M2-8 |
| `src/__tests__/components/AdminOverrideDialog.spec.ts` | Score pre-fill, save emit | AD-1, AD-2 |
| `src/__tests__/components/AdminDeleteDialog.spec.ts` | Confirm/cancel | AD-3, AD-4 |
| `src/__tests__/views/ProfileView.spec.ts` | Profile display, save, logout, theme | P-1 through P-9 |
| `src/__tests__/views/AdminView.spec.ts` | Admin guard, staleTime, admin tab | AD-5 through AD-7 |

---

## TEST-2 — Mandatory e2e Flows

The following e2e tests MUST produce a happy-path passing run for sprint-01 QA approval.

| File | Flow | Test IDs | Mandatory |
|------|------|----------|-----------|
| `tests/e2e/login.spec.ts` | Login flusso B (mock mode) → home | A1-E1, A1-E2 | YES |
| `tests/e2e/create-match.spec.ts` | Select format → add players → enter score → create | M1-E1, M1-E2, M3-E1 | YES |
| `tests/e2e/leaderboard.spec.ts` | View leaderboard → change filter → see `--` placeholders | LB-E1 through LB-E4 | YES |

Optional (nice-to-have):

| File | Flow | Test IDs | Mandatory |
|------|------|----------|-----------|
| `tests/e2e/confirm-match.spec.ts` | Quorum confirmation flow | M4-E1 through M4-E3 | NO |
| `tests/e2e/token-refresh.spec.ts` | Interceptor background refresh | A3-E1 | NO |

---

## Edge Cases

| Scenario | Test approach | Expected behavior | Mapped ID |
|----------|---------------|-------------------|-----------|
| Login started, app backgrounded before callback | Unit: timer mock; event listener still registered | `isLoggingIn` stays true; no timeout | A1 suite |
| Deep link fires with malformed URL (no `code` param) | Unit: fire `'auth-callback'` event with URL lacking `code` | `loginError.value` = "Callback non valido. Riprova." | A1 edge |
| Parallel confirm clicks on QuorumPanel | Unit: `isConfirming=true` disables button; optimistic update | No double POST | M4 edge |
| Score input: direct keyboard entry > 20 | Unit: simulate input of `25`, blur | Value clamped to 20; error message shown | M3-3 extension |
| Admin opens override dialog on non-confirmed match | Unit: button disabled state when status != confirmed | Button disabled (API returns 409 MATCH_NOT_CONFIRMED guard in component) | AD-1 extension |
| Leaderboard empty for selected filter | e2e/unit: mock returns empty `data: []` | `EmptyState` context `leaderboard-empty` with CTA "Vedi tutto il tempo" | LB edge |
| Player picker search returns 0 results | Unit: mock `useUsers` returns `[]` | `EmptyState` context `no-results` with query displayed | M2 edge |
| Network comes back online | Unit: fire `window.dispatchEvent(new Event('online'))` | `isOffline` → false; TanStack Query retries paused mutations; offline banner disappears | ERR-1 edge |
| `tauri-plugin-store` read fails at init | Unit: mock `store.get()` throws | Auth store falls back to `isAuthenticated: false`; router redirects to login | A2 edge |

---

## Test Isolation Contract

All tests in this plan MUST comply with the following isolation rules:

1. **No real HTTP calls** — all API modules mocked with `vi.mock()`.
2. **No real Tauri APIs** — `@tauri-apps/plugin-store`, `@tauri-apps/api/core`, `@tauri-apps/plugin-opener` mocked globally in `setup.ts`.
3. **No real localStorage tokens** — tests that check localStorage must start with a cleared `localStorage` (done in beforeEach).
4. **Pinia stores** — always use `createTestingPinia({ createSpy: vi.fn() })`.
5. **Vue Router** — stub or mock router for unit tests; real router with hash history for integration-style component tests.
6. **TanStack Query** — always create a fresh `QueryClient` per test to avoid cache bleed-through.
7. **e2e tests** — run with `VITE_AUTH_MOCK=true`; no external network requests.

---

## MatchCard — Status Variants (critical, no dedicated test case table)

`src/__tests__/components/MatchCard.spec.ts` must cover all 5 MatchStatus values + admin variant:

| Variant | Status | Key assertion |
|---------|--------|---------------|
| draft | `draft` | StatusBadge label "Bozza"; score hidden if `scoreA=null` |
| playing | `playing` | Animated live dot (`animate-pulse`); StatusBadge label "In corso" |
| awaiting_confirmation | `awaiting_confirmation` | Quorum progress bar visible |
| confirmed | `confirmed` | StatusBadge label "Confermata" (success variant) |
| cancelled | `cancelled` | StatusBadge label "Annullata" (error variant) |
| admin | any + `variant="admin"` | `[⋯]` overflow button visible; `emit('overflow')` fires when tapped |

---

## Total Test Case Count

| Category | Test cases | Critical |
|----------|-----------|---------|
| Unit — Stores | 10 (A2 + S2) | YES |
| Unit — Composables | 21 (A1 + A3 + LB-9/10) | YES |
| Unit — Components | 38 (M1 + M2 + M3 + M4 + LB + N1 + MatchCard variants) | YES |
| Unit — Views | 16 (P + AD) | NO (nice-to-have) |
| e2e — Mandatory | 8 (login + create-match + leaderboard) | YES |
| e2e — Optional | 4 (confirm-match + token-refresh) | NO |
| Config-verification | 3 (SETUP-1, SETUP-3) | BUILD-TIME |
| **Total** | **~100** | — |
