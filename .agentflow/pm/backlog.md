---
id: backlog-001
type: backlog
project: foosball-tauri
sprint: null
created_by: pm
created_at: 2026-05-18
status: open
requires_decision: false
---

# Backlog — Foosball Tauri

Priorità: P0 = bloccante DoD · P1 = core · P2 = importante · P3 = nice-to-have

## P0 — Fondamenta

- [ ] **SETUP-1** Configurare Tauri v2 per target mobile (iOS/Android), build OK
- [ ] **SETUP-2** Integrare TailwindCSS + tema dark/light
- [ ] **SETUP-3** Integrare `@tanstack/vue-query` + vue-router
- [ ] **AUTH-1** Login Azure SSO (flusso `/auth/*` da api.yaml)
- [ ] **AUTH-2** Gestione JWT (access + refresh) con secure storage Tauri
- [ ] **AUTH-3** Interceptor HTTP: refresh automatico su 401, fallback a login

## P1 — Flussi utente core

- [ ] **MATCH-1** Creazione partita (1v1, 2v2, 4v4)
- [ ] **MATCH-2** Aggiunta giocatori agli slot
- [ ] **MATCH-3** Inserimento risultato
- [ ] **MATCH-4** Flusso conferma risultato (quorum)
- [ ] **LB-1** Leaderboard utenti con filtri temporali
- [ ] **LB-2** Leaderboard coppie con filtri temporali
- [ ] **NAV-1** Bottom navigation bar mobile-first, tap target ampi

## P2 — Profilo & Admin

- [ ] **PROFILE-1** Visualizzazione profilo utente
- [ ] **PROFILE-2** Modifica base profilo
- [ ] **ADMIN-1** UI admin: override risultati partite confermate
- [ ] **ADMIN-2** UI admin: eliminazione partite

## P2 — Robustezza

- [ ] **ERR-1** Gestione errori API con toast (es. `MATCH_ALREADY_CONFIRMED`)
- [ ] **TEST-1** Test unitari componenti critici
- [ ] **TEST-2** Test e2e flussi principali

## P3 — Documentazione

- [ ] **DOC-1** README con istruzioni build/simulazione mobile locale

## Note

Tutti i P0/P1 derivano direttamente dalla Definition of Done del briefing.
Lo sprint planning assegnerà gli item allo sprint-01.
