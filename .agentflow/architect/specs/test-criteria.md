---
id: spec-tests-001
type: spec
project: foosball-tauri
sprint: "01"
created_by: architect
created_at: 2026-05-18
status: approved
requires_decision: false
---

# Test Criteria — Sprint 01

Acceptance criteria are Given/When/Then format.
Unit tests use Vitest + @vue/test-utils + jsdom + @pinia/testing.
e2e tests use Playwright (browser-based — not Tauri WebDriver).
Mock strategy: Tauri plugin APIs mocked in `src/__tests__/setup.ts`; API calls
mocked per-file with `vi.mock()`.

---

## Milestone 1 — Fondamenta & Auth

### SETUP-1 — Tauri v2 Mobile Build

**Unit (build verification)**:
- GIVEN the project scaffold exists
- WHEN `npm run tauri android build --debug` is executed
- THEN build exits 0 with an APK artifact in `src-tauri/gen/android/`

- GIVEN `tauri.conf.json`
- WHEN loaded
- THEN `productName` is `"Foosball Aziendale"`, `identifier` is `"com.foosball.app"`,
  `plugins.deep-link.mobile` contains `{ scheme: "foosball", host: "auth" }`

**Acceptance**: build artifact produced without errors; no compile warnings in `lib.rs`.

---

### SETUP-2 — TailwindCSS + Theme

**Unit test**: `src/__tests__/stores/theme.spec.ts`

- GIVEN the theme store with `mode: 'system'`
- WHEN `initTheme()` is called and the OS prefers dark
- THEN `document.documentElement.classList` contains `'dark'`

- GIVEN the theme store with `mode: 'system'`
- WHEN `setMode('light')` is called
- THEN `document.documentElement.classList` does NOT contain `'dark'`

- GIVEN the theme store
- WHEN `setMode('dark')` is called
- THEN `tauri-plugin-store` mock receives a write call with key `'theme'` and value `'dark'`

- GIVEN the theme store
- WHEN `initTheme()` is called and `tauri-plugin-store` returns `'light'`
- THEN `mode` is `'light'` and `document.documentElement.classList` does not have `'dark'`

**Acceptance**: theme store unit tests all pass; `tailwind.config.js` contains all
teal/amber/neutral token extensions from `system.md`.

---

### SETUP-3 — Dependency Integration

**Unit test**: `src/__tests__/setup-integration.spec.ts`

- GIVEN `src/main.ts`
- WHEN app is mounted in test environment
- THEN `usePinia()` returns a non-null instance
- THEN `useQueryClient()` returns a non-null QueryClient
- THEN `useRouter()` resolves to a vue-router instance with hash history

**Acceptance**: all imports resolve; `npm run build` exits 0.

---

### AUTH-1 — Login Flusso B (Azure SSO)

**Unit test**: `src/__tests__/composables/useAuth.spec.ts`

**Test 1 — Happy path login**:
- GIVEN `useAuth()` composable with `tauri-plugin-opener` mocked, Tauri event listener mocked
- WHEN `login()` is called
- THEN `plugin-opener.open()` is called with URL starting with `${VITE_API_BASE_URL}/auth/login`
- AND URL contains `code_challenge` and `code_challenge_method=S256` parameters (PKCE)

**Test 2 — Deep link callback handling**:
- GIVEN `login()` was called and `tauri-plugin-opener` opened the browser
- WHEN a Tauri `'auth-callback'` event fires with URL `foosball://auth/callback?code=abc123&state=xyz`
- THEN `POST /connect/exchange` is called with body `{ code: 'abc123', codeVerifier: <stored> }`

**Test 3 — Token storage**:
- GIVEN `POST /connect/exchange` mock returns `{ accessToken: 'at', refreshToken: 'rt', expiresIn: 900 }`
- WHEN the response is received
- THEN `tauri-plugin-store` mock receives write call with `accessToken: 'at'` and `refreshToken: 'rt'`
- AND `GET /auth/me` is called
- AND `router.push('/')` is called

**Test 4 — Login error**:
- GIVEN `POST /connect/exchange` mock returns 401
- WHEN the exchange fails
- THEN `isLoggingIn.value` is `false`
- AND `loginError.value` is a non-empty string
- AND no navigation occurs

**Test 5 — PKCE verifier not stored**:
- GIVEN `login()` is called
- WHEN `tauri-plugin-store` mock is inspected
- THEN it has NOT received a write call with key matching `codeVerifier`

**e2e test**: `tests/e2e/login.spec.ts`
- GIVEN the app is running with `VITE_AUTH_MOCK=true`
- WHEN the user taps "Accedi con Microsoft"
- THEN the login button shows loading state
- WHEN the mock deep-link callback fires automatically
- THEN the app navigates to `/` (Home)

---

### AUTH-2 — JWT Secure Storage

**Unit test**: `src/__tests__/stores/auth.spec.ts`

**Test 1 — Store hydration**:
- GIVEN `tauri-plugin-store` mock contains valid `accessToken` and `refreshToken`
- WHEN `authStore.hydrate()` is called and `GET /auth/me` mock returns a UserProfile
- THEN `authStore.isAuthenticated` is `true`
- AND `authStore.user.email` matches the mock UserProfile

**Test 2 — Empty store**:
- GIVEN `tauri-plugin-store` mock is empty
- WHEN `authStore.hydrate()` is called
- THEN `authStore.isAuthenticated` is `false`
- AND `authStore.user` is `null`

**Test 3 — isAdmin sourced from API**:
- GIVEN `GET /auth/me` mock returns `{ ...user, isAdmin: true }`
- WHEN `authStore.hydrate()` is called
- THEN `authStore.isAdmin` is `true`

**Test 4 — Tokens never in localStorage**:
- GIVEN any auth flow completes
- WHEN `window.localStorage` is inspected
- THEN it contains no keys containing `token`, `access`, or `refresh`

---

### AUTH-3 — Interceptor + Token Refresh

**Unit test**: `src/__tests__/composables/useAuth.spec.ts` (refresh section)

**Test 1 — 401 triggers refresh**:
- GIVEN an API call returns 401
- AND `tauri-plugin-store` mock contains a valid `refreshToken`
- WHEN the axios interceptor catches the 401
- THEN `POST /auth/refresh` is called with `{ refreshToken }` in the body

**Test 2 — Retry after refresh**:
- GIVEN `POST /auth/refresh` mock returns a new `TokenPair`
- WHEN refresh succeeds
- THEN the original request is retried with the new `accessToken`
- AND `tauri-plugin-store` mock receives updated `accessToken` and `refreshToken`

**Test 3 — Refresh failure → logout**:
- GIVEN `POST /auth/refresh` mock returns 401
- WHEN refresh fails
- THEN `tauri-plugin-store` is cleared of `accessToken` and `refreshToken`
- AND `authStore.user` becomes `null`
- AND `router.push('/login')` is called

**Test 4 — Parallel 401s do not trigger multiple refreshes**:
- GIVEN three concurrent API calls all return 401 simultaneously
- WHEN the interceptor handles all three
- THEN `POST /auth/refresh` is called exactly once (not three times)
- AND all three original requests are retried after the single refresh completes

**e2e test**: `tests/e2e/token-refresh.spec.ts`
- GIVEN the app is authenticated with `VITE_AUTH_MOCK=true`
- WHEN an API mock returns 401 once then 200 on retry
- THEN the user does not see a login redirect
- THEN the page content loads normally

---

### NAV-1 — Bottom Navigation

**Unit test**: `src/__tests__/components/BottomNav.spec.ts`

**Test 1 — Active tab indicator**:
- GIVEN `BottomNav` mounted with `currentRoute.path = '/'`
- WHEN rendered
- THEN the Home tab has `aria-current="page"`
- AND no other tabs have `aria-current="page"`

**Test 2 — Admin tab visibility**:
- GIVEN `authStore.isAdmin = false`
- WHEN `BottomNav` is rendered
- THEN no tab with `to="/admin"` is visible

- GIVEN `authStore.isAdmin = true`
- WHEN `BottomNav` is rendered
- THEN a tab with `to="/admin"` is visible

**Test 3 — Tap target size**:
- GIVEN any rendered tab item
- WHEN its bounding rect is measured
- THEN height ≥ 48 px AND width ≥ 48 px

**Test 4 — FAB amber**:
- GIVEN `BottomNav` rendered
- WHEN the center FAB button is inspected
- THEN it has `bg-amber-500` class (or equivalent CSS)

**Accessibility**:
- GIVEN `BottomNav` rendered
- WHEN accessibility tree is inspected
- THEN `<nav aria-label="Navigazione principale">` is present

---

## Milestone 2 — Flussi Utente, Admin, Test

### MATCH-1 — Selezione Formato

**Unit test**: `src/__tests__/components/MatchFormatSelector.spec.ts`

**Test 1 — Default selection**:
- GIVEN `MatchFormatSelector` mounted with `modelValue="2v2"`
- WHEN rendered
- THEN the `2v2` tile has `aria-checked="true"`
- AND the `1v1` and `4v4` tiles have `aria-checked="false"`

**Test 2 — Selection change**:
- GIVEN `MatchFormatSelector` rendered
- WHEN user taps the `1v1` tile
- THEN `emit('update:modelValue', '1v1')` fires

**Test 3 — Keyboard navigation**:
- GIVEN focus is on the `2v2` tile
- WHEN ArrowRight is pressed
- THEN focus moves to `4v4` tile

**e2e test**: `tests/e2e/create-match.spec.ts`
- GIVEN authenticated user on `/matches/new`
- WHEN user taps `1v1` tile
- THEN `1v1` tile shows teal selected border
- WHEN user taps "Continua"
- THEN route changes to `/matches/new/players?format=1v1`

---

### MATCH-2 — Aggiunta Giocatori

**Unit test**: `src/__tests__/components/PlayerSlot.spec.ts`

**Test 1 — Empty slot**:
- GIVEN `PlayerSlot` with `user=null`
- WHEN rendered
- THEN slot shows `+` icon and "Aggiungi" label
- AND `aria-label` contains "Slot vuoto"

**Test 2 — Filled slot**:
- GIVEN `PlayerSlot` with `user={ id: 1, displayName: 'Mario Rossi' }`
- WHEN rendered
- THEN Avatar is rendered with displayName "Mario Rossi"
- AND `aria-label` contains "Mario Rossi"

**Test 3 — Click opens picker**:
- GIVEN `PlayerSlot` not readonly
- WHEN tapped
- THEN `emit('click')` fires

**Test 4 — Readonly slot does not emit**:
- GIVEN `PlayerSlot` with `readonly=true`
- WHEN tapped
- THEN `emit('click')` does NOT fire

**Unit test**: `src/__tests__/components/PlayerPicker.spec.ts`

**Test 5 — Player search**:
- GIVEN `PlayerPicker` with `visible=true`
- WHEN user types "Mario" in the search input
- THEN `useUsers` is called with debounced query `'Mario'`

**Test 6 — Player selection**:
- GIVEN `PlayerPicker` with a list of users
- WHEN user taps a user row
- THEN `emit('select', user)` fires and `emit('close')` fires

---

### MATCH-3 — Inserimento Risultato (decision-003)

**Unit test**: `src/__tests__/components/ScoreInput.spec.ts`

**Test 1 — Score increments**:
- GIVEN `ScoreInput` with `scoreA=5 scoreB=3`
- WHEN the `+` button for scoreA is tapped
- THEN `emit('update:scoreA', 6)` fires

**Test 2 — Score decrements do not go below 0**:
- GIVEN `ScoreInput` with `scoreA=0`
- WHEN the `−` button is tapped
- THEN `emit('update:scoreA')` is NOT fired (or fires with 0, not -1)

**Test 3 — Score cap at 20**:
- GIVEN `ScoreInput` with `scoreA=20`
- WHEN the `+` button is tapped
- THEN `emit('update:scoreA')` is NOT fired (or fires with 20, not 21)

**Test 4 — Optional score in creation (decision-003)**:
- GIVEN `ScoreInput` with `optional=true` and both scores null
- WHEN rendered
- THEN NO validation error is shown

**Test 5 — Score present in creation flow**:
- GIVEN `MatchPlayersView` with score A=5, B=3 entered
- WHEN user taps "Crea Partita"
- THEN `POST /matches/:id/result` is called with `{ scoreA: 5, scoreB: 3 }`

**Test 6 — Creation without score**:
- GIVEN `MatchPlayersView` with no score entered (optional=true)
- WHEN user taps "Crea Partita"
- THEN `POST /matches/:id/result` is NOT called
- AND `POST /matches` succeeds and redirects to match detail

**e2e test**: `tests/e2e/create-match.spec.ts`
- GIVEN user on `/matches/new/players?format=2v2`
- WHEN user enters score A=5, B=3
- AND taps "Crea Partita"
- THEN `POST /matches` is called
- AND `POST /matches/:id/result` is called with the scores

---

### MATCH-4 — Conferma Risultato (quorum)

**Unit test**: `src/__tests__/components/QuorumPanel.spec.ts`

**Test 1 — Progress bar**:
- GIVEN `QuorumPanel` with `status.confirmedCount=2 quorumRequired=3`
- WHEN rendered
- THEN progress bar width is approximately 67%
- AND `aria-valuenow="2" aria-valuemax="3"` are set

**Test 2 — Confirm button visible for non-confirming player**:
- GIVEN `QuorumPanel` with `currentUserId=1` as a player
- AND `status.confirmations` does not include userId 1
- WHEN rendered
- THEN "Conferma Risultato" button is visible

**Test 3 — Confirm button hidden after confirming**:
- GIVEN `QuorumPanel` with `currentUserId=1`
- AND `status.confirmations` includes userId 1
- WHEN rendered
- THEN "Conferma Risultato" button is NOT visible
- AND "Hai confermato" success badge IS visible

**Test 4 — Non-player sees no confirm button**:
- GIVEN `QuorumPanel` with `currentUserId=99` (not in `matchPlayers`)
- WHEN rendered
- THEN "Conferma Risultato" button is NOT visible

**Test 5 — Confirm emits event**:
- GIVEN "Conferma Risultato" button is visible
- WHEN user taps it
- THEN `emit('confirm')` fires

**Test 6 — Quorum reached state**:
- GIVEN `status.quorumReached=true`
- WHEN rendered
- THEN "Quorum raggiunto" badge is visible

**e2e test**: `tests/e2e/confirm-match.spec.ts`
- GIVEN authenticated user (player of match) on `/matches/:id` with status `awaiting_confirmation`
- WHEN user taps "Conferma Risultato"
- THEN `POST /matches/:id/confirmations` is called
- AND the button is replaced by "Hai confermato" badge
- WHEN quorum is reached (mock returns `quorumReached: true`)
- THEN success toast "Partita confermata!" appears

---

### LB-1 / LB-2 — Leaderboard (decision-005 placeholder)

**Unit test**: `src/__tests__/components/LeaderboardRow.spec.ts`

**Test 1 — Wins displayed**:
- GIVEN `LeaderboardRow` with `wins=12 gamesPlayed=null winRate=null`
- WHEN rendered
- THEN "12 vinte" is visible

**Test 2 — Placeholder for gamesPlayed (decision-005)**:
- GIVEN `LeaderboardRow` with `gamesPlayed=null`
- WHEN rendered
- THEN `--` text is visible for gamesPlayed column
- AND a tooltip element or `aria-describedby` referencing "Dato non disponibile" is present

**Test 3 — Placeholder for winRate (decision-005)**:
- GIVEN `LeaderboardRow` with `winRate=null`
- WHEN rendered
- THEN `--` text is visible for winRate column

**Test 4 — Actual value rendered when provided**:
- GIVEN `LeaderboardRow` with `gamesPlayed=20 winRate=0.6`
- WHEN rendered
- THEN "20 partite" is visible
- AND "60%" is visible (NOT `--`)

**Test 5 — Top-3 rank color**:
- GIVEN `LeaderboardRow` with `rank=1`
- WHEN rendered
- THEN rank number has `text-teal-500` class

- GIVEN `LeaderboardRow` with `rank=4`
- WHEN rendered
- THEN rank number has `text-neutral-300` class

**Test 6 — Current user highlight**:
- GIVEN `LeaderboardRow` with `isCurrentUser=true`
- WHEN rendered
- THEN row has `bg-teal-50` class (or dark equivalent)

**Unit test**: `src/__tests__/composables/useLeaderboard.spec.ts`

**Test 7 — Filter change triggers refetch**:
- GIVEN `useLeaderboard()` is initialized
- WHEN `activeFilter` changes from `'total'` to `'week'`
- THEN the query key `['leaderboard', 'users', 'week']` is fetched
- AND the previous `'total'` query is still in cache

**e2e test**: `tests/e2e/leaderboard.spec.ts`
- GIVEN authenticated user navigates to `/leaderboard`
- WHEN page loads
- THEN 6 skeleton rows are shown initially
- THEN leaderboard rows replace them
- THEN each row shows "wins" value and "--" for both extra metrics
- WHEN user taps "Mese" chip
- THEN new leaderboard data is fetched

---

### PROFILE-1 / PROFILE-2 — Profilo

**Unit test**: `src/__tests__/views/ProfileView.spec.ts`

**Test 1 — Profile loading state**:
- GIVEN `ProfileView` mounted with `useProfile()` mocked to isLoading=true
- WHEN rendered
- THEN `SkeletonProfileHeader` is visible

**Test 2 — Profile display**:
- GIVEN `useProfile()` returns `{ id:1, displayName:'Mario Rossi', email:'m@c.com', isAdmin:false }`
- WHEN rendered
- THEN "Mario Rossi" heading is visible
- AND "m@c.com" is visible
- AND Admin badge is NOT visible

**Test 3 — isAdmin badge**:
- GIVEN `authStore.isAdmin=true`
- WHEN `ProfileView` is rendered
- THEN Admin badge (StatusBadge) is visible

**Test 4 — Save displayName**:
- GIVEN `displayNameInput` has value `"Mario R."`
- WHEN "Salva modifiche" is tapped
- THEN `updateProfile('Mario R.')` is called

**Test 5 — Display name too short**:
- GIVEN `displayNameInput` has value `"A"` (1 char, below min 2)
- WHEN "Salva modifiche" is tapped
- THEN `updateProfile()` is NOT called
- AND an inline error is shown

**Test 6 — Logout confirmation dialog**:
- GIVEN "Esci dall'account" is tapped
- WHEN dialog appears
- AND user taps "Esci"
- THEN `authStore.logout()` is called

**Test 7 — Theme toggle cycles modes**:
- GIVEN `themeStore.mode = 'system'`
- WHEN toggle is activated once
- THEN `themeStore.mode` changes to `'light'`
- WHEN activated again
- THEN `themeStore.mode` changes to `'dark'`

---

### ADMIN-1 / ADMIN-2 — Admin UI (decision-003 tab)

**Unit test**: `src/__tests__/components/AdminOverrideDialog.spec.ts`

**Test 1 — Dialog pre-fills scores**:
- GIVEN `AdminOverrideDialog` mounted with `match.scoreA=5 match.scoreB=3`
- WHEN dialog is opened (`visible=true`)
- THEN `ScoreInput` shows scoreA=5 and scoreB=3

**Test 2 — Save emits payload**:
- GIVEN `AdminOverrideDialog` visible with scores changed to A=6, B=3
- WHEN "Salva" is tapped
- THEN `emit('save', { matchId: match.id, scoreA: 6, scoreB: 3 })` fires

**Unit test**: `src/__tests__/components/AdminDeleteDialog.spec.ts`

**Test 3 — Delete confirmation**:
- GIVEN `AdminDeleteDialog` with `matchId=42`
- WHEN "Elimina" is tapped
- THEN `emit('confirm', 42)` fires

**Test 4 — Cancel closes dialog without emit**:
- GIVEN `AdminDeleteDialog` visible
- WHEN "Annulla" is tapped
- THEN `emit('confirm')` does NOT fire
- AND `emit('update:visible', false)` fires

**Unit test**: `src/__tests__/views/AdminView.spec.ts`

**Test 5 — Admin guard redirects non-admin**:
- GIVEN `authStore.isAdmin=false`
- WHEN user navigates to `/admin`
- THEN router redirects to `/`

**Test 6 — Admin view loads matches with staleTime=0**:
- GIVEN `AdminView` mounted with `authStore.isAdmin=true`
- WHEN component mounts
- THEN `GET /matches` is called with staleTime 0 (re-fetched on every mount)

**Test 7 — Admin tab visible in BottomNav**:
- GIVEN `authStore.isAdmin=true`
- WHEN `BottomNav` is rendered
- THEN the Admin tab (5th tab, icon="shield") is visible

---

### ERR-1 — Gestione Errori API

**Unit test**: `src/__tests__/composables/useMatches.spec.ts` (error handling section)

**Test 1 — API error code mapped to toast**:
- GIVEN `POST /matches/:id/confirmations` returns 409 with `code: 'MATCH_ALREADY_CONFIRMED'`
- WHEN `confirmMatch()` is called
- THEN `useToast().add()` is called with severity `error`
- AND toast message is "Partita già confermata. Non puoi modificarla." (see components.md §7 mapping)

**Test 2 — INSUFFICIENT_PLAYERS error**:
- GIVEN `POST /matches/:id/result` returns 400 with `code: 'INSUFFICIENT_PLAYERS'`
- WHEN `submitResult()` is called
- THEN toast message is "Aggiungi tutti i giocatori prima di procedere."

**Test 3 — Generic 500 error**:
- GIVEN any API call returns 500
- THEN toast message is "Errore del server. Riprova tra poco."

**Test 4 — Network offline toast**:
- GIVEN `useNetwork` detects `navigator.onLine = false`
- WHEN a mutation is attempted
- THEN toast shows "Connessione assente. Riprova quando sei online."

**Test 5 — Raw error code never shown to user**:
- GIVEN any API error
- WHEN the toast message is rendered
- THEN the message text does NOT contain the raw error code string (e.g., `MATCH_ALREADY_CONFIRMED`)

---

### TEST-1 — Critical Unit Test Coverage

The following test files MUST exist and ALL their tests MUST pass for sprint-01 QA approval:

| Test file | Covers |
|-----------|--------|
| `src/__tests__/stores/auth.spec.ts` | Store hydration, token handling, admin flag |
| `src/__tests__/stores/theme.spec.ts` | Dark/light/system modes, persistence |
| `src/__tests__/composables/useAuth.spec.ts` | Login flusso B, PKCE, token storage, refresh, logout |
| `src/__tests__/composables/useLeaderboard.spec.ts` | Filter change, cache keys |
| `src/__tests__/components/MatchCard.spec.ts` | All 5 status variants, admin variant |
| `src/__tests__/components/QuorumPanel.spec.ts` | Confirm/confirmed/quorum-reached states |
| `src/__tests__/components/ScoreInput.spec.ts` | Increment/decrement/caps/optional mode |
| `src/__tests__/components/LeaderboardRow.spec.ts` | Wins display, `--` placeholders, tooltip |
| `src/__tests__/components/BottomNav.spec.ts` | Active tab, admin tab visibility, tap targets |

Additional test files (lower criticality — nice to have for sprint-01):
- `src/__tests__/components/PlayerSlot.spec.ts`
- `src/__tests__/components/PlayerPicker.spec.ts`
- `src/__tests__/components/AdminOverrideDialog.spec.ts`
- `src/__tests__/components/AdminDeleteDialog.spec.ts`
- `src/__tests__/views/ProfileView.spec.ts`
- `src/__tests__/views/AdminView.spec.ts`

---

### TEST-2 — e2e Test Coverage

The following e2e flows MUST have at least a happy-path test passing:

| Test file | Flow |
|-----------|------|
| `tests/e2e/login.spec.ts` | Login flusso B (mock mode) → home |
| `tests/e2e/create-match.spec.ts` | Select format → add players → enter score → create |
| `tests/e2e/leaderboard.spec.ts` | View leaderboard → change filter → see `--` placeholders |

Optional (nice to have for sprint-01):
- `tests/e2e/confirm-match.spec.ts` — quorum confirmation flow
- `tests/e2e/token-refresh.spec.ts` — interceptor background refresh

---

## Edge Cases

| Scenario | Expected behavior |
|----------|-------------------|
| Login started, app backgrounded before callback | `isLoggingIn` stays true; event listener still active; no timeout (user returns) |
| Deep link fires with malformed URL (no `code` param) | `loginError` set to "Callback non valido. Riprova." |
| Parallel confirm clicks on QuorumPanel | Optimistic update prevents double call; button disabled while `isConfirming=true` |
| Score input: direct keyboard entry > 20 | Clamped to 20 on blur; error message shown |
| Admin opens override dialog on non-confirmed match | Button is disabled (API returns 409 MATCH_NOT_CONFIRMED — guard in component) |
| Leaderboard empty for selected filter | `EmptyState` context `leaderboard-empty` with CTA "Vedi tutto il tempo" which sets filter to `total` |
| Player picker search returns 0 results | `EmptyState` context `no-results` with query displayed |
| Network comes back online | TanStack Query auto-retries paused mutations; offline banner disappears |
| tauri-plugin-store read fails at init | Auth store falls back to `isAuthenticated: false`, redirects to login |

---

## Definition of Done

Sprint-01 is complete when:
1. `npm test` (Vitest) exits 0 with all critical unit tests passing
2. `npm run test:e2e` exits 0 for login, create-match, leaderboard e2e tests
3. All backlog items (MATCH-1 through ADMIN-2, ERR-1) are implemented and reviewed
4. Code Reviewer has approved (`code-review.md` status: approved)
5. QA report exists at `.agentflow/teams/team-01/qa/report.md`
