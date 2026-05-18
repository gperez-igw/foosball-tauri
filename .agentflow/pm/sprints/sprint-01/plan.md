---
id: plan-01
type: plan
project: foosball-tauri
sprint: "01"
created_by: pm
created_at: 2026-05-18
status: open
requires_decision: false
---

# Sprint 01 — Plan

## Sprint Goal

Consegnare l'MVP completo dell'app Foosball mobile (Tauri v2 + Vue 3): setup
dello stack, autenticazione Azure SSO (flusso B), flussi partita / conferma
quorum / leaderboard / profilo, UI admin, gestione errori API e test sui
componenti critici. Target = Definition of Done del briefing.

## Team

team-01 — 2 implementer + 1 reviewer (vedi `architect/setup/teams.md`):
- **frontend-ui** — `src/views/`, `src/components/`, `src/layouts/`, `src/router/`, `public/`
- **frontend-api** — `src/api/`, `src/stores/`, `src/composables/` + file condivisi
- **frontend-reviewer** — review (no scrittura codice)
- QA — test plan + esecuzione test

## Scope — item del backlog inclusi

Tutti i P0/P1/P2 del backlog. P3 (DOC-1) in fase Documentazione.

### Milestone 1 — Fondamenta & Auth

| Item | Descrizione | Owner |
|------|-------------|-------|
| SETUP-1 | Tauri v2 configurato per target mobile (iOS/Android), build OK | frontend-api |
| SETUP-2 | TailwindCSS + tema dark/light (preferenza OS + override profilo) | frontend-api |
| SETUP-3 | `@tanstack/vue-query` + Pinia + vue-router + PrimeVue integrati | frontend-api |
| AUTH-1 | Login Azure SSO — flusso B (browser di sistema + deep link Tauri) | frontend-api + frontend-ui |
| AUTH-2 | Gestione JWT (access+refresh) con secure storage Tauri (plugin-store) | frontend-api |
| AUTH-3 | Interceptor HTTP: refresh automatico su 401, fallback al login | frontend-api |
| NAV-1 | Bottom navigation bar mobile-first, tap target ampi, layout app | frontend-ui |

### Milestone 2 — Flussi utente, Admin, Test

| Item | Descrizione | Owner |
|------|-------------|-------|
| MATCH-1 | Creazione partita (1v1, 2v2, 4v4) — selettore formato | frontend-ui + frontend-api |
| MATCH-2 | Aggiunta giocatori agli slot (player picker) | frontend-ui + frontend-api |
| MATCH-3 | Inserimento risultato (anche durante la creazione — decision-003) | frontend-ui + frontend-api |
| MATCH-4 | Flusso conferma risultato (quorum panel) | frontend-ui + frontend-api |
| LB-1 | Leaderboard utenti con filtri temporali (placeholder partite/win rate) | frontend-ui + frontend-api |
| LB-2 | Leaderboard coppie con filtri temporali (placeholder) | frontend-ui + frontend-api |
| PROFILE-1 | Visualizzazione profilo utente | frontend-ui + frontend-api |
| PROFILE-2 | Modifica base profilo | frontend-ui + frontend-api |
| ADMIN-1 | UI admin (tab dedicata): override risultati partite confermate | frontend-ui + frontend-api |
| ADMIN-2 | UI admin: eliminazione partite | frontend-ui + frontend-api |
| ERR-1 | Gestione errori API con toast (es. `MATCH_ALREADY_CONFIRMED`) | frontend-ui + frontend-api |
| TEST-1 | Test unitari Vitest sui componenti critici | QA |
| TEST-2 | Test e2e sui flussi principali | QA |

## Milestones

## Milestone 1
status: pending

## Milestone 2
status: pending

## Acceptance Criteria

- Progetto Tauri v2 buildabile per simulatore iOS/Android.
- Login Azure SSO funzionante (client flusso B; endpoint backend mockato — vedi cr-001).
- Tutti i flussi utente del briefing implementati e collegati alle API.
- Gestione errori API con toast.
- `npm test` PASS — test unitari ed e2e sui componenti/flussi critici.
- UI mobile-first aderente al design "Field Glow" approvato.

## Decisions / CR riferiti

- decision-001 — stack Vue 3
- decision-002 — Pinia + TanStack Query, PrimeVue + Tailwind
- decision-003 — score in creazione, tab admin, leaderboard 3 metriche
- decision-004 — prototipo approvato
- decision-005 — architettura approvata, leaderboard placeholder, auth flusso B
- cr-001 — dipendenza backend: endpoint code-exchange per auth mobile

## Risks

| Rischio | Mitigazione |
|---------|-------------|
| Auth bloccata su dipendenza backend (cr-001) | Client del flusso B implementato e testato con mock; cr-001 trasmesso al team foosball-api |
| Leaderboard: API non fornisce partite/win rate | Placeholder `--` per sprint-01; componente con prop nullable (decision-005) |
| Build mobile Tauri in ambiente CI/dev | SETUP-1 verifica build presto; e2e su componenti se simulatore non disponibile |
