---
id: progress-frontend-api
type: progress
project: foosball-tauri
sprint: 01
team: team-01
created_by: frontend-api
created_at: 2026-05-18
status: milestone-ready
prototype_ready: false
requires_decision: false
---

# Frontend API Layer — Progress Report

## M1: Setup + Auth Data Layer

**Status**: complete
**Spec ref**: architect/specs/architecture.md, architect/specs/api.yaml, architect/specs/ui-components.md

### Files Created / Modified

**Configuration**:
- `package.json` — all runtime + devDependencies, test scripts added
- `vite.config.ts` — `@` alias added (`resolve: { alias: { '@': './src' } }`)
- `tailwind.config.js` — full design tokens from designer/system.md (teal/amber/neutral palette, Nunito Sans, shadows, animations)
- `src/style.css` — CSS custom properties for design tokens, dark mode
- `src/primevue-pt.ts` — PrimeVue unstyled pass-through config (Button, Dialog, Toast, InputText, Listbox, TabView, Tooltip)
- `src/main.ts` — async bootstrap: Pinia, VueQueryPlugin (QueryClient), PrimeVue, ToastService, Tooltip, router; pre-mount: initTheme + hydrate
- `src/App.vue` — theme watcher, OS prefers-color-scheme listener, useNetwork(), error boundary
- `vitest.config.ts` — jsdom, globals: true, setupFiles, coverage config
- `.env.test` — VITE_AUTH_MOCK=true, VITE_API_BASE_URL=http://localhost:3000/api/v1

**Tauri (src-tauri/)**:
- `tauri.conf.json` — productName, identifier, window 390×844, CSP, deep-link mobile config
- `Cargo.toml` — foosball-tauri, tauri-plugin-store, mobile-only deep-link dependency
- `src/lib.rs` — store + opener plugins always; mobile deep-link handler emitting `auth-callback` event
- `capabilities/default.json` — store (get/set/delete/load/save), opener permissions

**API layer (src/api/)**:
- `types.ts` — all types from api.yaml: TokenPair, UserProfile, MatchType/Status/Player/Summary/Detail, ConfirmationEntry/Status, TimeFilter, LeaderboardUserEntry/PairEntry, AuditLogEntry, ErrorResponse, ApiError class, ERROR_MESSAGES map
- `client.ts` — Axios instance, getStoredAccessToken/RefreshToken, storeTokens, clearStoredTokens; 401 interceptor with isRefreshing+refreshQueue pattern; lazy imports to avoid circular deps
- `auth.ts` — exchangeCode (VITE_AUTH_MOCK bypass), refreshTokens, logout, getMe
- `matches.ts` — listMatches (filters, pagination), getMatch, createMatch, updateMatch, deleteMatch
- `confirmations.ts` — getMatchConfirmations, confirmMatch, unconfirmMatch
- `leaderboard.ts` — getLeaderboardUsers, getLeaderboardPairs
- `users.ts` — getUserProfile
- `admin.ts` — getAuditLog, getAdminUsers, setUserActive, createAdminMatch, deleteAdminMatch

**Stores (src/stores/)**:
- `auth.ts` — user: UserProfile|null, isAuthenticated, isAdmin, hydrate(), setUser(), clearUser()
- `theme.ts` — mode: 'light'|'dark'|'system', initTheme() (reads settings.bin), setMode() (persists to settings.bin), applyThemeToDocument()
- `ui.ts` — isOffline (initialized from navigator.onLine), setOffline(), toastQueue, addToast()

**Security constraints met**:
- Tokens stored ONLY in tauri-plugin-store (auth.bin) — never localStorage/sessionStorage
- PKCE codeVerifier in module-level memory ONLY (`let _pendingCodeVerifier`) — never persisted
- Pinia = client state only; API data in vue-query
- isAdmin read from API (/auth/me) only, never derived locally
- No v-html usage anywhere in my area

---

## M2: Composables

**Status**: complete
**Spec ref**: architect/specs/ui-components.md §Composables

### Files Created (src/composables/)

- `useAuth.ts` — login() with PKCE Flusso B (system browser → deep-link → exchangeCode), refreshTokens(), logout(), isLoggingIn, loginError, isAdmin
- `useMatches.ts` — matches list (infinite query, staleTime 30s), match detail (staleTime 15s), based on options.matchId presence
- `useMatchMutations.ts` — createMatch, updateMatch, deleteMatch mutations (retry: 0, invalidates match queries)
- `useConfirmations.ts` — confirmations query (staleTime 10s), confirm/unconfirm mutations
- `useLeaderboard.ts` — activeFilter ref (default 'total'), usersData + pairsData queries (staleTime 5min), filter change triggers new query key
- `useUsers.ts` — getUserProfile, profileCache (workaround for missing GET /users endpoint — note in progress)
- `useProfile.ts` — current user profile query (staleTime 5min)
- `useAdmin.ts` — audit log, admin users, admin mutations (staleTime: 0 always-fresh)
- `useNetwork.ts` — online/offline detection, updates uiStore.isOffline, offline toast

### Gaps / Workarounds

- `useUsers` — no GET /users endpoint in api.yaml. Returns profile from /auth/me for current user, sparse data from match cache for others. `gamesPlayed` and `winRate` always null per decision-005.

---

## Tests

**Status**: 96/96 passing

| File | Tests | Status |
|------|-------|--------|
| src/__tests__/stores/auth.spec.ts | 6 | PASS |
| src/__tests__/stores/theme.spec.ts | 6 | PASS |
| src/__tests__/composables/useAuth.spec.ts | 7 | PASS |
| src/__tests__/composables/useLeaderboard.spec.ts | 3 | PASS |
| src/__tests__/components/LeaderboardRow.spec.ts | 21 | PASS |
| src/__tests__/components/MatchCard.spec.ts | 18 | PASS |
| src/__tests__/components/QuorumPanel.spec.ts | 11 | PASS |
| src/__tests__/components/ScoreInput.spec.ts | 14 | PASS |
| src/__tests__/components/BottomNav.spec.ts | 10 | PASS |

**Note**: My ownership area tests are the stores and composables test files. Component tests above were written by QA/frontend-ui agents.

---

## Build Status

- `vue-tsc --noEmit` on src/ (excluding test files): **0 errors**
- `npm run build`: **BLOCKED** by frontend-ui issues (see shared/bugs.md BUG-001, BUG-002)
  - BUG-001: Missing `/public/logo.svg` referenced in `src/views/LoginView.vue`
  - BUG-002: TypeScript errors in `src/__tests__/components/BottomNav.spec.ts`

---

## UX Review

Per ux-review skill (applied to composable contracts):
- All async states handled: queries expose `isLoading`, `isError`, `data` with defaults (`[] or null`)
- Error normalization: all errors normalized to `ApiError` with Italian messages via `getErrorMessage()`
- Offline state: `useNetwork` updates `uiStore.isOffline`, triggers offline toast
- Auth race condition handled: `isRefreshing` flag + subscriber queue prevents parallel token refresh

---

## Metrics

- Files created: 11 API files, 3 stores, 9 composables, 4 test setup/test files
- Lines of production code: ~1,200
- Test coverage: 22 composable/store tests written; component tests by QA (74 additional)
- All 96 tests pass
