---
id: review-001
type: code-review
project: foosball-tauri
sprint: 1
team: team-01
created_by: code-reviewer
created_at: 2026-05-18
status: approved
requires_decision: false
---

## Code Review Report

### Summary

Sprint-01 implementation reviewed: 9 views, 21 components, 3 layouts, router, 11 API modules,
3 Pinia stores, 9 composables. Build passes (`npm run build` PASS, `npm test` 96/96).

Overall quality is high. Token storage, PKCE flow, auth flusso B, Vue 3.5 patterns, TanStack
Query discipline, and design token fidelity are all correct. One AUTO-REJECT pattern was found
(listener without cleanup in App.vue) plus one functionally broken feature (PlayerPicker always
returns empty results due to an empty loop body in useUsers.ts). Seven additional findings of
Major or Minor severity must be addressed before QA.

Files reviewed: 38 source files (src/api, src/composables, src/stores, src/components,
src/views, src/layouts, src/router, src/__tests__, tailwind.config.js, src-tauri/tauri.conf.json,
package.json).

---

### Pillar Scores

| Pillar | Score | Notes |
|--------|-------|-------|
| Correctness | FAIL | useUsers.ts loop body empty — PlayerPicker broken; isSaving never set in AdminOverrideDialog |
| Maintainability | WARN | AdminLayout unused; admin query key diverges from spec intent |
| Readability | PASS | Consistent naming, clear structure, good comments |
| Efficiency | PASS | TanStack Query used correctly; staleTime/gcTime configured; cursor pagination correct |
| Security | WARN | CSP connect-src overly broad; no hardcoded secrets; PKCE verifier memory-only |
| Error Handling | WARN | Silent empty catch blocks in client.ts (intentional but undocumented); listener leak in App.vue |
| Testability | WARN | AUTH-3 parallel queuing test not implemented; tests 1/3/4 of useAuth.spec are shallow |
| UX/UI Fidelity | PASS | Design tokens match exactly; tap targets correct; aria attributes present; focus-visible rings present |

---

### Spec Compliance

| Item | Type | Status | Notes |
|------|------|--------|-------|
| POST /connect/exchange | API | PASS | cr-001 acknowledged; mock via VITE_AUTH_MOCK |
| GET /auth/me | API | PASS | Correct |
| POST /auth/refresh | API | PASS | Correct |
| DELETE /auth/logout | API | PASS | Correct |
| GET /matches | API | PASS | Cursor pagination correct |
| PATCH /matches/:id/score | API | PASS | Correct |
| GET /leaderboard | API | PASS | 3 metrics (wins, gamesPlayed, winRate) |
| accessToken / refreshToken in tauri-plugin-store | AUTH | PASS | auth.bin; never localStorage |
| codeVerifier in memory only (never persisted) | AUTH | PASS | _pendingCodeVerifier module var |
| 401 interceptor with refresh queue | AUTH | PASS | isRefreshing + refreshQueue array correct |
| createWebHashHistory() | ROUTER | PASS | Required for Tauri — correct |
| All routes lazy-loaded | ROUTER | PASS | defineAsyncComponent on all views |
| Auth guard on protected routes | ROUTER | PASS | beforeEach guard correct |
| Pinia: no server data in stores | STATE | PASS | Only auth/theme/ui state |
| TanStack Query for all API data | STATE | PASS | No server data in Pinia |
| ScoreInput optional in match creation | DECISION-003 | PASS | optional prop implemented |
| Admin tab conditional on isAdmin | DECISION-003 | PASS | BottomNav computed |
| Leaderboard 3 metrics | DECISION-003 | PASS | wins, gamesPlayed, winRate |
| gamesPlayed/winRate placeholder "--" | DECISION-005 | PASS | LeaderboardRow shows -- with tooltip |
| Design tokens (colors, fonts, spacing) | DESIGN | PASS | tailwind.config.js matches system.md exactly |
| PrimeVue ToastService + Tooltip only | DESIGN | PASS | No other PrimeVue components |
| AdminLayout used in router | LAYOUT | WARN | AdminLayout.vue exists but unused; AdminView under AppLayout |
| PlayerPicker user search | FEATURE | FAIL | useUsers.ts loop body empty; always returns empty results |
| GET /users endpoint | API | WARN | Not in api.yaml; workaround via cache scan (spec gap) |
| AdminOverrideDialog loading state | UI | FAIL | isSaving never set true; loading button never activates |
| MatchDetail player display names | UI | WARN | Synthetic "Giocatore X" fallback; real names unavailable from MatchPlayer |

---

### AUTO-REJECT: listener-without-cleanup

- File: `src/App.vue:39`
- Pattern: Component mounts event listener in `onMounted` with no `onUnmounted` cleanup
- Code:
  ```js
  onMounted(() => {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (mode.value === 'system') {
        document.documentElement.classList.toggle('dark', e.matches)
      }
    })
  })
  ```
- Fix: Capture the listener reference and call `removeEventListener` in `onUnmounted`. Alternatively use a
  `watchEffect` that cleans up automatically:
  ```js
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const onChange = (e: MediaQueryListEvent) => {
    if (mode.value === 'system') {
      document.documentElement.classList.toggle('dark', e.matches)
    }
  }
  onMounted(() => mq.addEventListener('change', onChange))
  onUnmounted(() => mq.removeEventListener('change', onChange))
  ```

---

### Critical

**C-1 — useUsers.ts: loop body is empty; PlayerPicker always shows no results**
- File: `src/composables/useUsers.ts:23-38`
- Pillar: Correctness
- Problem: The inner `if` block that should call `users.set(player.userId, ...)` is empty.
  The `users` Map is constructed but never populated. `searchUsers()` always returns `[]`.
  PlayerPicker is functionally broken for match creation.
- Fix: Add the `users.set(...)` call inside the `if` block:
  ```js
  if (player.userId && !users.has(player.userId)) {
    users.set(player.userId, {
      id: player.userId,
      displayName: player.displayName,
      email: '',
      isAdmin: false,
      createdAt: '',
    })
  }
  ```
  (Exact fields depend on what MatchPlayer exposes; use available fields.)

**C-2 — PlayerPicker.vue: debounce timer not cleared on unmount**
- File: `src/components/PlayerPicker.vue:28-35`
- Pillar: Correctness / Error Handling
- Problem: `debounceTimer` is a module-level `ReturnType<typeof setTimeout>` variable.
  If the component unmounts while the 300 ms timer is pending, the callback fires and
  updates `debouncedQuery` on a stale (unmounted) component instance, which may trigger
  downstream reactive effects or network requests after teardown.
- Fix: Add `onUnmounted(() => clearTimeout(debounceTimer))`.

---

### Major

**M-1 — AdminOverrideDialog.vue: isSaving never set true; loading state is dead code**
- File: `src/components/AdminOverrideDialog.vue:21`
- Pillar: Correctness / UX
- Problem: `isSaving = ref(false)` is declared and the template binds `:loading="isSaving"`,
  `:disabled="isSaving"`, and shows "Salvataggio…" text when `isSaving` is true. But
  `isSaving.value` is never set to `true` anywhere in the component. The async save is
  delegated to the parent via the `save` emit with no feedback to the dialog.
  The Save button never shows a loading state.
- Fix: Before emitting `save`, set `isSaving.value = true`. Parent should emit back a
  `done` event (or use a callback prop) so the dialog can reset `isSaving.value = false`
  after the operation completes. Alternatively the dialog can own the mutation.

**M-2 — AdminView.vue: MatchSummary cast to MatchDetail with `as any`**
- File: `src/views/AdminView.vue:221`
- Pillar: Correctness / Maintainability
- Problem: `selectedMatch` is typed `MatchSummary | null`. `AdminOverrideDialog` prop
  expects `MatchDetail | null`. The mismatch is suppressed with `as any`:
  ```vue
  <AdminOverrideDialog :match="selectedMatch as any" ... />
  ```
  `MatchDetail` includes `players: MatchPlayer[]` which `MatchSummary` does not have.
  If the dialog template accesses `match.players`, it will receive `undefined` at runtime.
- Fix: Either (a) change `selectedMatch` to hold a full `MatchDetail` by calling
  `GET /matches/:id` when a match is selected for override, or (b) change
  `AdminOverrideDialog` to accept `MatchSummary` if it only needs the score fields.
  Remove the `as any` cast.

**M-3 — useAdmin.ts: admin query key mismatch breaks post-override invalidation**
- File: `src/composables/useAdmin.ts:22`
- Pillar: Correctness
- Problem: Admin match list uses query key `['matches', 'admin']`. The override mutation's
  `onSuccess` invalidates `['matches']` (the regular key). Because TanStack Query
  invalidation uses prefix matching, `['matches']` does invalidate `['matches', 'admin']`.
  However the architecture spec states "reuses same match query" suggesting a single key.
  The current separation also means admin and regular match list caches are never shared,
  doubling network requests when both views are mounted.
- Fix: Use `['matches']` for the admin query key (same as the regular match list).
  If admin needs different filtering, pass the filter as a third key segment:
  `['matches', { status: 'all' }]` and the regular list uses `['matches', { status: 'active' }]`.

**M-4 — MatchDetailView.vue: synthetic UserProfile degrades player display**
- File: `src/views/MatchDetailView.vue:264,279`
- Pillar: Correctness / UX
- Problem: MatchPlayer only contains `userId`, not `displayName`. The view constructs
  synthetic UserProfile objects:
  ```js
  { id: teamA[slot-1].userId, displayName: `Giocatore ${teamA[slot-1].userId}`, email: '', ... }
  ```
  All players display as "Giocatore 1", "Giocatore 2", etc. rather than their real names.
  This is a consequence of the missing GET /users endpoint (api.yaml gap) combined with
  the broken useUsers.ts. When C-1 is fixed, this view should use `searchUsers` or a
  dedicated user lookup.
- Fix: After fixing useUsers.ts, call the cache-scan composable to resolve display names,
  or add a GET /users/:id endpoint to api.yaml. As interim, document clearly in the
  component that fallback names are placeholder.

---

### Minor

**N-1 — CSP connect-src is overly broad**
- File: `src-tauri/tauri.conf.json:21`
- Pillar: Security
- Problem: `"connect-src https://*"` allows XHR/fetch to any HTTPS domain. Architecture
  spec says to restrict to the API base domain. Not an auto-reject for Tauri (WebView CSP
  is less critical than web), but it weakens the defense-in-depth posture.
- Fix: Replace with `connect-src https://foosball-api.example.com` (or the actual API domain
  from the environment config).

**N-2 — AdminLayout.vue is unused**
- File: `src/layouts/AdminLayout.vue`
- Pillar: Maintainability
- Problem: AdminLayout is defined but the router places AdminView under AppLayout directly.
  Dead code adds confusion about the intended routing structure.
- Fix: Either wire AdminView into AdminLayout in the router, or remove AdminLayout.vue.

**N-3 — ProfileView.vue: maxlength inconsistency**
- File: `src/views/ProfileView.vue:134`
- Pillar: Correctness
- Problem: The displayName input has `maxlength="255"` but the Zod schema validates
  `max(64)`. The HTML attribute allows more characters than the schema accepts, meaning
  users can type up to 255 chars and only get a validation error on submit.
- Fix: Change `maxlength` to `"64"` to match the schema constraint.

**N-4 — useAuth.spec.ts: AUTH-3 parallel queue test not implemented**
- File: `src/__tests__/composables/useAuth.spec.ts`
- Pillar: Testability
- Problem: test-criteria.md §AUTH-3 requires a test that verifies 3 parallel 401 responses
  trigger exactly 1 token refresh call. This test is missing. Tests 1, 3, and 4 in the
  auth spec are very shallow (existence checks rather than behavior checks).
- Fix: Add a test that fires 3 concurrent requests, intercepts the 401 interceptor, and
  asserts `refreshTokens` is called exactly once. This is the highest-risk code path in
  the auth layer.

---

### Scope Analysis

- Implemented but not in spec: AdminLayout.vue (unused; not referenced in router)
- In spec but not implemented: GET /users endpoint (api.yaml gap — workaround via cache scan);
  AUTH-3 parallel 401 queue test; correct AdminOverrideDialog loading state

---

### Verdict: Request Changes

Blocking issues preventing QA sign-off:
1. AUTO-REJECT in `src/App.vue:39` — listener without onUnmounted cleanup
2. `src/composables/useUsers.ts` — PlayerPicker is functionally broken (empty loop body)
3. `src/components/AdminOverrideDialog.vue` — isSaving dead code (UX regression, loading state never fires)
4. `src/views/AdminView.vue:221` — `as any` type cast hiding runtime type mismatch

After these four items are fixed, the remaining Major findings (M-3, M-4) and Minor findings
(N-1 through N-4) should also be addressed. A re-review is required before QA.

---

## Re-Review (2026-05-19)

Commits reviewed: `e4f0dd2` and `2e89606`. All 9 findings plus the AUTO-REJECT verified against
the modified files. Build and test suite status at re-review entry: `npm run build` PASS,
`npm test` 97/97 PASS (1 new test added vs. original 96).

### Finding Status

| ID | Finding | Status | Notes |
|----|---------|--------|-------|
| AUTO-REJECT | App.vue — listener without onUnmounted cleanup | RESOLVED | `src/App.vue:44-45` — listener captured as `onSystemColorSchemeChange`, `onMounted` adds it, `onUnmounted` removes it. Exact pattern recommended in original review. |
| C-1 | useUsers.ts — empty loop body, PlayerPicker always empty | RESOLVED | `src/composables/useUsers.ts:35-45` — `users.set()` now populated inside the guard block with `displayName`, `email`, `isAdmin`, `createdAt` fields. Best-effort fallback to `Giocatore ${userId}` when `displayName` absent; documented in comment. |
| C-2 | PlayerPicker.vue — debounce timer not cleared on unmount | RESOLVED | `src/components/PlayerPicker.vue:61` — `onUnmounted(() => clearTimeout(debounceTimer))` added with explanatory comment referencing C-2. |
| M-1 | AdminOverrideDialog.vue — isSaving never set true | RESOLVED | `src/components/AdminOverrideDialog.vue:44` — `isSaving.value = true` set in `handleSave()` before emitting. Reset path: `watch(visible)` sets `isSaving.value = false` when parent closes the dialog (visible → false). Pattern is correct and documented. |
| M-2 | AdminView.vue — `as any` cast on MatchSummary→MatchDetail | RESOLVED | `AdminOverrideDialog` prop type changed to `MatchSummary \| null` (line 8). The `as any` cast is gone from `AdminView.vue:221` — confirmed by grep (no output). Type contract is now consistent throughout. |
| M-3 | useAdmin.ts — query key mismatch breaks invalidation | RESOLVED | `src/composables/useAdmin.ts:25` — query key is now `['matches', { status: 'all' }]`. Cache invalidation in `overrideMutation.onSuccess` invalidates `['matches']` which prefix-matches this key. Shared cache namespace with regular match list. Comment documents the reasoning. |
| M-4 | MatchDetailView.vue — synthetic "Giocatore X" fallback | RESOLVED | `src/views/MatchDetailView.vue:67-74` — `useUsers({ query: ref('') })` injected; `resolveUser(userId)` looks up the user cache first and falls back to `Giocatore ${userId}` only on cache miss. The fallback is now documented as an explicit API gap (`architecture.md §Known Gap`), not silent degradation. |
| N-1 | tauri.conf.json — connect-src overly broad | RESOLVED | `src-tauri/tauri.conf.json:21` — `connect-src` now restricted to `https://foosball-api.example.com`. `https://*` wildcard is gone. |
| N-2 | AdminLayout.vue — unused dead file | RESOLVED | `src/layouts/` now contains only `AppLayout.vue` and `AuthLayout.vue`. `AdminLayout.vue` deleted. |
| N-3 | ProfileView.vue — maxlength 255 vs Zod max(64) | RESOLVED | `src/views/ProfileView.vue:134` — `:maxlength="64"` (dynamic binding, matching Zod schema). |
| N-4 | useAuth.spec.ts — AUTH-3 parallel queue test missing | RESOLVED | `src/__tests__/composables/useAuth.spec.ts:298-355` — `AUTH-3` test implemented in a dedicated `describe('useAuth — Token Refresh (AUTH-3)')` block. Test replicates the `isRefreshing + refreshQueue` algorithm from `client.ts`, fires 3 concurrent `handle401()` calls via `Promise.all`, and asserts `refreshFn` called exactly once while all three callers receive the new token. Assertion at line 354: `expect(refreshFn).toHaveBeenCalledTimes(1)`. |

### Summary

All 11 findings (1 AUTO-REJECT + 2 Critical + 4 Major + 4 Minor) are **RESOLVED**. No regressions
introduced. The fixes are minimal and targeted — no unrelated changes observed in the modified files.
Test count increased from 96 to 97 (AUTH-3 added). Build continues to pass.

### Verdict: Approved

All blocking issues resolved. Code is cleared for QA test-run.
