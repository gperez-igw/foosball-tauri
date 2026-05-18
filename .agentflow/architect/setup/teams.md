---
id: setup-001
type: setup
project: foosball-tauri
sprint: "01"
created_by: architect
created_at: 2026-05-18
status: approved
requires_decision: false
---

# Team Structure — Foosball Tauri

## Team: team-01

Single frontend team. Two implementers + one reviewer.
No backend team (project is frontend-only; API is external and immutable).

---

## Implementers

### frontend-ui

**Role**: UI implementation — views, layouts, routing, visual components.

**Owned directories** (sole write access):
- `src/views/` — page-level Vue components (one file per route)
- `src/components/` — reusable UI components (MatchCard, PlayerSlot, Avatar, etc.)
- `src/layouts/` — layout wrappers (AppLayout, AuthLayout, AdminLayout)
- `src/router/` — vue-router configuration and route guards

**Reads but does NOT write**:
- `src/stores/` (for consuming store state)
- `src/composables/` (for using composables)
- `src/api/` (for type imports)

**Shared files** — changes require PM mediation (owner: frontend-api):
- `src/main.ts`
- `src/App.vue`
- `src/style.css`
- `package.json`
- `vite.config.ts`
- `tailwind.config.js`
- `src/primevue-pt.ts`

---

### frontend-api

**Role**: Data layer — API client, Pinia stores, composables (vue-query hooks).

**Owned directories** (sole write access):
- `src/api/` — HTTP client, per-resource API modules, TypeScript types derived from docs/api.yaml
- `src/stores/` — Pinia stores (auth, ui, theme)
- `src/composables/` — TanStack Query hooks (useMatchQuery, useLeaderboard, etc.)

**Shared files** (owns as primary maintainer — others request changes via PM):
- `src/main.ts` — app bootstrap, plugin registration (PrimeVue, Pinia, vue-query, router)
- `src/App.vue` — root component, theme class management
- `src/style.css` — global CSS custom properties (design tokens)
- `package.json` — dependencies
- `vite.config.ts` — build config, path aliases
- `tailwind.config.js` — design token extension
- `src/primevue-pt.ts` — global PrimeVue pass-through configuration
- `src-tauri/` — Tauri configuration and Rust source (tauri.conf.json, capabilities, Cargo.toml, lib.rs)

---

### frontend-reviewer

**Role**: Code review — does not write application code.

**Owned directories**: none (review comments only)

**Responsibilities**:
- Review all PRs from frontend-ui and frontend-api
- Check against `architecture.md`, `ui-components.md`, `references/`
- Verify accessibility (WCAG 2.1 AA), mobile-first responsive behavior
- Verify token storage uses tauri-plugin-store (not localStorage)
- Verify TanStack Query conventions (query keys, staleTime, invalidation)
- Verify Pinia store scope (client state only, no server data)
- Output: `.agentflow/teams/team-01/shared/code-review.md`

---

## File Ownership Summary

| Path | Owner | Notes |
|------|-------|-------|
| `src/views/` | frontend-ui | |
| `src/components/` | frontend-ui | |
| `src/layouts/` | frontend-ui | |
| `src/router/` | frontend-ui | |
| `src/api/` | frontend-api | |
| `src/stores/` | frontend-api | |
| `src/composables/` | frontend-api | |
| `src/main.ts` | frontend-api | others: request via PM |
| `src/App.vue` | frontend-api | others: request via PM |
| `src/style.css` | frontend-api | others: request via PM |
| `src/primevue-pt.ts` | frontend-api | others: request via PM |
| `package.json` | frontend-api | others: request via PM |
| `vite.config.ts` | frontend-api | others: request via PM |
| `tailwind.config.js` | frontend-api | others: request via PM |
| `src-tauri/` | frontend-api | others: request via PM |
| `public/` | frontend-ui | static assets |
| `index.html` | frontend-api | |
| `docs/api.yaml` | READ-ONLY | external spec — never modify |
| `references/` | architect | read by all |
| `.agentflow/architect/` | architect | |
| `.agentflow/teams/team-01/` | teams | per-role subdirs |

---

## Inter-Team Dependencies

This project has one team and no backend team.

**Critical dependency**: `docs/api.yaml` is external and immutable. The frontend
client types in `src/api/types.ts` are derived from it. frontend-api owns those
types; frontend-ui imports them.

**Shared state boundary**:
- Pinia stores (frontend-api) → consumed by views/components (frontend-ui)
- TanStack Query composables (frontend-api) → consumed by views/components (frontend-ui)
- When frontend-ui needs a new composable, it requests it via PM → frontend-api implements

---

## Tech Stack

| Concern | Technology | Notes |
|---------|-----------|-------|
| App shell | Tauri v2 | Mobile target: iOS + Android |
| Frontend framework | Vue 3.5 + Composition API `<script setup lang="ts">` | |
| Build tool | Vite 6 | |
| State (client) | Pinia 3 | Session, theme, UI flags only |
| State (server) | @tanstack/vue-query | All API data and cache |
| UI components | PrimeVue (unstyled + Tailwind PT) | |
| Styling | TailwindCSS (mobile-first) | |
| HTTP client | axios | With 401 interceptor for token refresh |
| Routing | vue-router 4 | Navigation guards for auth + admin |
| Token storage | @tauri-apps/plugin-store | Encrypted; never localStorage |
| Auth | Azure SSO → internal JWT | System browser; 15 min access / 24h refresh |
| Typing | TypeScript strict | |
| Testing | Vitest + @vue/test-utils + jsdom | Unit; Playwright for e2e |

---

## GitHub Repository

Repository: existing scaffold in working directory `/workspaces/foosball-tauri`
Branch convention:
- `main` — stable, sprint-merged code
- `sprint-01` — active sprint branch
- Feature branches: `sprint-01/feat/[name]` (created off `sprint-01`)

Sprint branch `sprint-01` must be created before implementation begins.
