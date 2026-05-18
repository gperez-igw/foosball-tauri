---
id: decision-003
type: decision
status: approved
topic: Approvazione design system + risposte alle domande aperte
date: 2026-05-18
sprint: "01"
---

## Question

1. Approvi il design system "Field Glow"?
2. Q1 — Quando si inserisce il punteggio della partita?
3. Q2 — Dove vanno le azioni admin (override/elimina)?
4. Q3 — Cosa mostra ogni riga della leaderboard?

(Q4 palette e Q5 dark mode gestite con i default: palette teal+amber,
dark mode segue preferenza OS con override manuale nel profilo.)

## User Response

1. **Approvo** il design system "Field Glow".
2. Q1: **Anche durante la creazione** — lo step 2 della creazione partita
   include una riga di score input (oltre al Dettaglio partita).
3. Q2: **Tab Admin dedicata** — 5a tab nella bottom nav, visibile solo agli
   admin, con lista partite e azioni override/eliminazione.
4. Q3: **Vittorie + partite + win rate** — ogni riga leaderboard mostra
   vittorie, partite giocate e percentuale vittorie.

## Impact

Design approvato → si procede a Prototyper, poi Architect specs.
- Architect/Frontend: lo schermo "Nuova partita — slot giocatori" deve
  includere score input opzionale; il punteggio resta editabile anche nel
  Dettaglio partita.
- Mantiene la route `/admin` e la 5a tab condizionale (`is_admin`).
- La leaderboard mostra 3 metriche per riga (wins, games, win rate) → righe
  più alte; l'API `docs/api.yaml` deve fornire games/win rate o questi vanno
  derivati lato client (Architect da verificare in spec).
- Palette teal+amber confermata; dark mode = preferenza OS + override profilo.
