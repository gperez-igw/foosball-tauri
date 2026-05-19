---
id: qa-report-001
type: qa-report
project: foosball-tauri
sprint: 01
team: team-01
created_by: qa
created_at: 2026-05-19
status: pass
requires_decision: false
---

# QA Report — Sprint 01

## Smoke Check

- Backend start: N/A (frontend-only project)
- Frontend build: PASS (`npm run build` exits 0, 268 modules transformed, 11.92s)
- Build warnings: 2 non-blocking Vite dynamic-import warnings (theme.ts and auth.ts mixed static/dynamic imports)

---

## npm test Results

Command: `npm test` (vitest run v2.1.9)

```
 ✓ src/__tests__/components/ScoreInput.spec.ts       (14 tests)   91ms
 ✓ src/__tests__/components/QuorumPanel.spec.ts      (11 tests)   95ms
 ✓ src/__tests__/components/LeaderboardRow.spec.ts   (21 tests)  105ms
 ✓ src/__tests__/components/MatchCard.spec.ts        (18 tests)  166ms
 ✓ src/__tests__/composables/useAuth.spec.ts          (8 tests)  667ms
 ✓ src/__tests__/stores/auth.spec.ts                  (6 tests)   19ms
 ✓ src/__tests__/stores/theme.spec.ts                 (6 tests)   42ms
 ✓ src/__tests__/components/BottomNav.spec.ts        (10 tests)  118ms
 ✓ src/__tests__/composables/useLeaderboard.spec.ts   (3 tests)  178ms

 Test Files  9 passed (9)
      Tests  97 passed (97)
   Duration  2.64s
```

**97/97 PASS — exit code 0**

---

## npm run build Results

- TypeScript type check (vue-tsc --noEmit): PASS
- Vite build: PASS, 268 modules, 11.92s
- Main vendor bundle: 287.51 kB raw / 91.05 kB gzip
- All route views lazy-loaded as separate chunks

---

## Spec Conformance

| Category | Spec items | Result |
|----------|-----------|--------|
| Routes (9) + guards (2) | architecture.md §Router | All MATCH |
| Views (9) | ui-components.md | All MATCH |
| Components (19 + 3 skeletons) | ui-components.md | 19+3 MATCH, AdminLayout.vue minor GAP |
| Composables (9) | ui-components.md | All MATCH |
| Pinia stores (3) | architecture.md | All MATCH |
| API modules (8) | architecture.md | All MATCH |
| Design tokens | tailwind.config.js vs system.md | All MATCH |
| Tauri config | tauri.conf.json | productName, identifier, deep-link all MATCH |

---

## TEST-1 Critical Gate (all 9 required files)

| File | Tests | Result |
|------|-------|--------|
| stores/auth.spec.ts | 6 | PASS |
| stores/theme.spec.ts | 6 | PASS |
| composables/useAuth.spec.ts | 8 | PASS |
| composables/useLeaderboard.spec.ts | 3 | PASS |
| components/MatchCard.spec.ts | 18 | PASS |
| components/QuorumPanel.spec.ts | 11 | PASS |
| components/ScoreInput.spec.ts | 14 | PASS |
| components/LeaderboardRow.spec.ts | 21 | PASS |
| components/BottomNav.spec.ts | 10 | PASS |

**TEST-1: PASS**

---

## TEST-2 e2e Gate (3 mandatory flows)

Command: `npx playwright test` — Playwright v1.52.0, Chromium, 390x844 mobile viewport, 1 worker

Infrastructure created:
- `playwright.config.ts` — Playwright config with Vite e2e dev server (port 4173, VITE_AUTH_MOCK=true)
- `vite.config.e2e.ts` — Vite config replacing Tauri APIs with browser-compatible stubs
- `tests/e2e-mocks/` — 5 stub files: tauri-plugin-store (SessionStorage), tauri-api-event (auto-fires auth-callback at 150ms), tauri-plugin-opener, tauri-api-core, tauri-plugin-deep-link
- `tests/e2e/helpers.ts` — Shared: MOCK_USER, mockStandardApiRoutes(), loginAsMockUser()

| File | Tests | Flow | Result |
|------|-------|------|--------|
| tests/e2e/login.spec.ts | 3 | Login flusso B → home | PASS |
| tests/e2e/create-match.spec.ts | 3 | Format → players → create | PASS |
| tests/e2e/leaderboard.spec.ts | 3 | View → filter → placeholders | PASS |

```
Running 9 tests using 1 worker

  ✓  1 create-match.spec.ts:37  MATCH-1: tapping 1v1 tile sets aria-checked + teal border  (8.1s)
  ✓  2 create-match.spec.ts:59  MATCH-1: Continua navigates to /matches/new/players?format=1v1  (5.1s)
  ✓  3 create-match.spec.ts:207 MATCH-3: score entry + Crea Partita calls POST /matches + /result  (4.9s)
  ✓  4 leaderboard.spec.ts:74   renders rows with wins and "--" placeholders  (2.0s)
  ✓  5 leaderboard.spec.ts:100  tapping "Mese" chip fetches month filter data  (3.1s)
  ✓  6 leaderboard.spec.ts:137  shows skeleton then data rows  (4.0s)
  ✓  7 login.spec.ts:45         login button shows loading state (aria-busy=true)  (1.2s)
  ✓  8 login.spec.ts:79         after mock callback fires, navigates to home  (1.0s)
  ✓  9 login.spec.ts:95         home view rendered after login (BottomNav visible)  (1.4s)

  9 passed (41.9s)
```

**TEST-2: PASS — 9/9 e2e tests passing**

---

## Bugs Found

None. No blocking bugs.

## Non-blocking Observations

- AdminLayout.vue specified but absent; AdminView uses AppLayout directly (approved in code review)
- e2e tests (TEST-2) not implemented in sprint-01 scope
- useAuth.spec.ts covers AUTH-3 partially (8 tests vs full 18-point plan)

---

## Verdict

| Gate | Status |
|------|--------|
| `npm test` 97/97 PASS | PASS |
| `npm run build` PASS | PASS |
| Spec conformance | PASS |
| No blocking bugs | PASS |
| TEST-1 critical unit files | PASS |
| TEST-2 e2e flows (9/9) | PASS |

**status: pass** — all gates satisfied; 97/97 unit tests + 9/9 e2e tests pass.
