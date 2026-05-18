---
id: setup-001
type: setup
project: foosball-tauri
sprint: null
created_by: pm
created_at: 2026-05-18
status: open
requires_decision: false
---

# Project Setup — Foosball Tauri

## Macro-goal

App frontend nativa mobile-first (Tauri v2, target iOS/Android) per il sistema
Foosball aziendale. Consuma l'API REST esterna documentata in `docs/api.yaml`.
Stack: Tauri v2 + Vue 3 + Vite + TailwindCSS + `@tanstack/vue-query`.

## Scope analysis

Progetto **frontend-only**: nessun backend da implementare (vincolo briefing).
L'API è esterna e già documentata in OpenAPI (`docs/api.yaml`). Il lavoro è:
- Setup Tauri v2 con target mobile
- UI mobile-first (bottom nav, tap target ampi, dark/light theme)
- Auth Azure SSO + gestione JWT con refresh automatico su 401
- Flussi: creazione partite (1v1/2v2/4v4), slot giocatori, risultato + quorum,
  leaderboard utenti/coppie con filtri temporali, profilo
- UI admin: override/eliminazione partite
- Client API generato/integrato dalla spec OpenAPI

## Team proposal — 1 team (team-01)

Progetto a complessità media, un solo dominio (frontend). Un singolo team con
ownership splittata tra 2 implementer frontend, come da `agents` nel briefing.

| Ruolo | N | Agenti | Ownership |
|-------|---|--------|-----------|
| Designer | 1 | designer | `.agentflow/designer/*` |
| Prototyper | 1 | prototyper | `.agentflow/teams/team-01/frontend/prototypes/` |
| Architect | 1 | architect | `.agentflow/architect/*` |
| Frontend | 2 | frontend-ui, frontend-api | vedi sotto |
| Frontend Reviewer | 1 | frontend-reviewer (reviewer) | review only |
| QA | 1 | qa | `.agentflow/teams/team-01/qa/*`, `tests/` |

**Backend**: non spawnato — nessuna `schema.sql`, API esterna.

### File ownership frontend (da raffinare in architect/setup/teams.md)

- **frontend-ui** — owns: `src/components/`, `src/pages/` (o `src/views/`),
  `src/layouts/`
- **frontend-api** — owns: `src/api/`, `src/composables/` (il briefing cita
  `src/hooks/` ma su Vue corrisponde a `src/composables/`)
- **Shared files** (`package.json`, `vite.config.ts`, `tailwind.config`,
  `src/main.ts`, `src/router/`, `src-tauri/`): owned da frontend-api o
  assegnati dall'Architect; modifiche mediate dal PM.

## Stack note

- Lo scaffold esistente è Tauri v2 + Vue 3 + Vite (mantenuto — decision-001).
- Da aggiungere: TailwindCSS, `@tanstack/vue-query`, vue-router, client HTTP
  (Axios o fetch wrapper), plugin Tauri secure storage.
- Test: Vitest (unit) + Playwright o WebdriverIO (e2e), come deciderà QA/Architect.

## Status

`open` — proposta team. Si procede con Skill Discovery e poi spawn Designer.
