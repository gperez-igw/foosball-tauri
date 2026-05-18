---
id: review-specs-01
type: review
project: foosball-tauri
sprint: "01"
created_by: architect
created_at: 2026-05-18
status: approved
requires_decision: true
topic: Sprint-01 specs ready — approve to start frontend teams
---

# Sprint-01 Specs Review

## Specs Summary

| Spec | Count |
|------|-------|
| Views | 9 (Login, Home, MatchNew, MatchPlayers, MatchDetail, Leaderboard, Profile, Admin, 404) |
| Reusable components | 18 (MatchCard, PlayerSlot, Avatar, BottomNav, PageHeader, QuorumPanel, ScoreInput, MatchFormatSelector, PlayerPicker, LeaderboardRow, TimeFilterChips, StatusBadge, AdminOverrideDialog, AdminDeleteDialog, EmptyState, OfflineBanner, + 3 Skeletons) |
| Composables (frontend-api) | 8 (useAuth, useMatches, useMatchMutations, useConfirmations, useLeaderboard, useUsers, useProfile, useAdmin, useNetwork) |
| Pinia stores | 3 (auth, theme, ui) |
| Unit test targets (critical) | 9 files × multiple tests |
| e2e test files | 3 (login, create-match, leaderboard) |
| API endpoints consumed | 18 (from docs/api.yaml) + 1 pending (cr-001) |

## Specs Produced / Updated

| File | Status | Description |
|------|--------|-------------|
| `architect/specs/ui-components.md` | NEW | Full spec for all 9 views + 18 components: props, emits, states, composable contracts, accessibility, dark-mode |
| `architect/specs/test-criteria.md` | NEW | Given/When/Then acceptance criteria for all M1+M2 backlog items; 50+ test cases; edge cases table; Definition of Done |
| `architect/specs/architecture.md` | UPDATED | Auth Flow section rewritten for Flusso B (decision-005): PKCE, deep-link event, /connect/exchange mock contract |
| `architect/change-requests/cr-001.md` | UPDATED | Architect Analysis section compiled: effort S, inconsistency risk low, Option B recommendation with full rationale |

## Key Decisions Reflected

| Decision | Reflected in specs |
|----------|--------------------|
| decision-003: score in step-2 creation | `MatchPlayersView` includes `ScoreInput` with `optional=true`; handleCreate() calls `/result` only if score provided |
| decision-003: tab Admin 5th (is_admin) | `BottomNav` conditionally renders 5th tab; `AdminView` route guard + AdminView spec |
| decision-003: leaderboard 3 metrics | `LeaderboardRow` props: `wins`, `gamesPlayed?`, `winRate?`; row height accommodates 3-line metric stack |
| decision-005: Flusso B auth | `LoginView` + `useAuth()` spec covers PKCE generation, deep-link listener, POST /connect/exchange, mock flag |
| decision-005: leaderboard placeholder | `LeaderboardRow` shows `--` + Tooltip "Dato non disponibile" when gamesPlayed/winRate null |
| decision-005: token storage plugin-store | `useAuth` spec: codeVerifier never persisted; tokens only in tauri-plugin-store; test verifies no localStorage writes |

## Open Issues (non-blocking for sprint-01 start)

### ISSUE 1 — cr-001: POST /connect/exchange (EXTERNAL DEPENDENCY)

The `/connect/exchange` endpoint does not exist in `docs/api.yaml` and is not
implemented by foosball-api. Sprint-01 implements the client side with:
- `VITE_AUTH_MOCK=true` env flag in `.env.test`
- `src/api/auth.ts` `exchangeCode()` returns a static `TokenPair` fixture when mock is active
- All AUTH unit tests pass with the mock
- Integration with the real backend requires removing the mock flag and foosball-api
  delivering the endpoint per the contract documented in `architecture.md`

**CR-001 must be transmitted to foosball-api team** (PM action — noted in cr-001 Resolution).

### ISSUE 2 — User Search Endpoint (known gap)

`docs/api.yaml` does not expose a `GET /users` or search endpoint. The `PlayerPicker`
requires a searchable user list. Sprint-01 workaround: `useUsers()` derives a user
list from the union of `UserProfile` records seen in previously fetched match players
(deduplicated by userId). This is a degraded experience — user picker will be empty
for new installs with no match history. Flagged for escalation to foosball-api team.

**Action required** (PM): escalate both user-search gap and cr-001 to foosball-api.

---

## Preflight Check Results

### Security checklist:
- [x] Every endpoint has auth requirement specified (public: /auth/login, /connect/exchange mock; auth required: all others)
- [x] Every endpoint that accepts input has validation: displayName 2–64, scores 0–20, matchType enum, userId > 0
- [x] No HTML/markdown rendering — text interpolation only; v-html not used
- [x] Token storage: tauri-plugin-store (encrypted) — never localStorage; tests verify this
- [x] No hardcoded secrets — VITE_API_BASE_URL env var; mock tokens are fixtures only
- [x] Rate limiting: documented at API level (10 req/min on /auth/login, /auth/refresh)

### Performance checklist:
- [x] Pagination: cursor-based (nextCursor) on match list; leaderboard limit=20
- [x] staleTime defined per query (30s match list, 5min leaderboard, etc.)
- [x] Bundle size target: main bundle < 200KB gzip (from architecture.md)
- [x] Lazy loading: all route views via dynamic import(); AdminView only for admin users

### Completeness checklist:
- [x] Every component has props, emits, states defined
- [x] Composable contracts (return types, query keys, mutation signatures) specified
- [x] All API errors map to toast messages (see components.md §7 error code → message table)
- [x] Error handling strategy defined (architecture.md Error Handling Spec)
- [x] dependencies vs devDependencies distinguished (architecture.md Dependency Spec)

## Next Steps (pending user approval)

1. PM creates sprint branch `sprint-01` (or confirms it exists)
2. PM spawns `frontend-api` implementer with:
   - Scope: `src/api/`, `src/stores/`, `src/composables/`, shared files
   - Key deliverables: client.ts (401 interceptor + refresh queue), auth.ts (Flusso B + PKCE + mock),
     all composables per ui-components.md contracts, Pinia stores
3. PM spawns `frontend-ui` implementer with:
   - Scope: `src/views/`, `src/components/`, `src/layouts/`, `src/router/`
   - Key deliverables: all 9 views, 18 components, router + guards
4. After implementation: PM spawns Code Reviewer → QA → Milestone Reviews
