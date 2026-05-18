---
id: decision-005
type: decision
status: approved
topic: Approvazione architettura + leaderboard placeholder + flusso auth mobile B
date: 2026-05-18
sprint: "01"
---

## Question

1. Approvi l'architettura tecnica del setup?
2. ISSUE 1 — la leaderboard deve mostrare wins + partite + win rate ma l'API
   restituisce solo `wins`. Come procedere?
3. ISSUE 2 — quale flusso di auth mobile Azure SSO adottare?

## User Response

1. **Architettura approvata** (struttura cartelle, routing hash, Pinia per stato
   client / vue-query per dati API, secure storage Tauri, Vitest per i test).
2. ISSUE 1: **Placeholder per sprint-01** — la leaderboard mostra `wins` dall'API
   e `--` con tooltip "Dato non disponibile" per partite/win rate; componente
   `LeaderboardRow` con prop nullable per assorbire i campi futuri.
3. ISSUE 2: **Flusso B — Code exchange separato.** L'utente ha chiarito che il
   backend foosball-api NON reindirizza dopo `/connect`: risponde HTTP 200 con
   JSON `{accessToken, refreshToken, expiresIn}`. Nessun deep link esistente.
   Flusso B scelto: registrare `foosball://auth/callback` come redirect URI su
   Azure, il client Tauri cattura il `code` dal deep link e lo scambia con un
   endpoint backend dedicato (es. `POST /connect/exchange`). Token mai nell'URL.

## Impact

- Architettura approvata → sprint planning + Architect specs (ui-components.md,
  test-criteria.md).
- ISSUE 1: leaderboard entra in sprint-01 con metriche placeholder; resta aperta
  l'escalation al team API per aggiungere `gamesPlayed`/`winRate`.
- ISSUE 2 — **scope**: il flusso B richiede una modifica al backend foosball-api
  (nuovo endpoint `POST /connect/exchange` + redirect URI deep link su Azure).
  Il briefing di foosball-tauri marca le modifiche backend come non-scope:
  si apre il CR-001 che documenta la **dipendenza** verso il progetto
  foosball-api; l'implementazione backend è del team foosball-api, non di questo
  team. Lato foosball-tauri si costruisce il client del flusso B, che resta
  bloccato a runtime finché il backend non espone l'endpoint.
- L'Architect deve aggiornare la sezione auth di architecture.md al flusso B
  (l'assunzione precedente del redirect deep link era errata).
