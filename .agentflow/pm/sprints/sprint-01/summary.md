---
id: summary-01
type: summary
project: foosball-tauri
sprint: 1
created_by: pm
created_at: 2026-05-19
status: complete
---

# Sprint-01 Summary — foosball-tauri

## Overview

Sprint-01 ha consegnato l'MVP completo dell'app **Foosball** (gestione partite di
calcbalio) come applicazione mobile **Tauri v2 + Vue 3**. Tutti gli item P0/P1/P2
del backlog sono stati implementati, rivisti e testati. La Definition of Done del
briefing è soddisfatta.

## Deliverables

**Stack & setup**
- Tauri v2 configurato per target desktop + mobile (iOS/Android)
- Vue 3 + Vite + TypeScript, TailwindCSS con tema dark/light (preferenza OS + override)
- TanStack Vue Query + Pinia + Vue Router + PrimeVue (Toast + Tooltip)

**Implementazione frontend**
- 9 viste, 22 componenti, 3 layout, router con hash history e auth guard
- Data layer: 11 moduli API, 3 store Pinia (auth/theme/ui), 9 composable
- Auth Azure SSO flusso B (browser di sistema + deep link), token in tauri-plugin-store,
  PKCE verifier in memoria, interceptor 401 con coda di refresh

**Funzionalità**
- Creazione partita (1v1/2v2/4v4), aggiunta giocatori, inserimento risultato
- Flusso conferma con quorum, leaderboard utenti e coppie con filtri temporali
- Profilo utente (visualizzazione + modifica), UI admin (override + eliminazione partite)
- Gestione errori API con toast in italiano

**Test**
- 97 test unit Vitest (componenti, store, composable) — tutti PASS
- 9 test e2e Playwright (login, create-match, leaderboard) — tutti PASS
- `npm run build` PASS

**Documentazione**
- README.md, docs/API.md, docs/DEPLOYMENT.md

## Backlog Status

| Priorità | Item | Stato |
|----------|------|-------|
| P0 | SETUP-1/2/3, AUTH-1/2/3 | ✅ 6/6 completati |
| P1 | MATCH-1/2/3/4, LB-1/2, NAV-1 | ✅ 7/7 completati |
| P2 | PROFILE-1/2, ADMIN-1/2, ERR-1, TEST-1/2 | ✅ 7/7 completati |
| P3 | DOC-1 | ✅ completato (README) |

**Tutti i 20 item del backlog completati.** Definition of Done del briefing soddisfatta.

## Quality Gates

| Gate | Esito |
|------|-------|
| Code Review | APPROVED — 11 finding risolti, re-review pulita |
| QA — unit + build | PASS — 97/97 unit, build PASS |
| QA — e2e (TEST-2) | PASS — 9/9 Playwright |
| Architect Milestone Review | PROCEED — 64/64 check conformi |

## Decisions

- decision-2026-05-18-1404 — stack frontend: Vue 3
- decision-2026-05-18-1409 — Pinia + TanStack Query, PrimeVue
- decision-2026-05-18-1421 — design system approvato
- decision-2026-05-18-1450 — prototipo approvato
- decision-2026-05-18-1512 — architettura + auth flusso B
- decision-2026-05-18-1527 — spec sprint-01 approvate
- decision-2026-05-19-0810 — implementare gli e2e prima della chiusura sprint

## Known Limitations / Tech Debt

- **cr-001** — auth mobile dipende da `POST /connect/exchange` del backend foosball-api,
  non ancora disponibile. Mitigato con `VITE_AUTH_MOCK=true`.
- **GAP-1** — `GET /users` assente in api.yaml: PlayerPicker e nomi giocatori usano un
  workaround via cache scan; nomi fallback "Giocatore N" dove non risolvibili.
- `gamesPlayed` / `winRate` in leaderboard mostrati come `--` (placeholder, decision-005).
- `AdminLayout.vue` rimosso (era inutilizzato).
- CSP `connect-src` da restringere al dominio API reale in produzione.

## Next Sprint Candidates

- Backend foosball-api: implementare `POST /connect/exchange` e `GET /users`
- Rimuovere `VITE_AUTH_MOCK`, abilitare auth Azure reale
- Completare metriche leaderboard (gamesPlayed, winRate)
