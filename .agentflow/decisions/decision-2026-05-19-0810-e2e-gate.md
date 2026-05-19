---
id: decision-2026-05-19-0810-e2e-gate
type: decision
status: accepted
topic: TEST-2 e2e gate — implementare i test Playwright prima della chiusura sprint-01
date: 2026-05-19
sprint: 1
---

## Question

Il QA ha rilevato che i 3 test e2e Playwright obbligatori del `test-criteria.md §TEST-2`
(`login.spec.ts`, `create-match.spec.ts`, `leaderboard.spec.ts`) non sono stati
implementati nello sprint-01. La suite unit (97 test) copre gli stessi criteri a
livello unitario e il QA ha emesso verdetto PASS. Opzioni presentate all'utente:

- A) Rinviare i 3 e2e allo sprint-02 come primo item di backlog
- B) Bloccare la chiusura: implementare i 3 e2e ora prima del sprint close
- C) Implementare solo `login.spec.ts` ora, rinviare gli altri 2

## User Response

Opzione B — **Blocca: implementa e2e ora**. I 3 test e2e Playwright vanno
implementati e devono passare prima di chiudere lo sprint-01.

## Impact

- Sprint-01 NON si chiude finché i 3 e2e non passano.
- Si introduce una nuova dipendenza: `@playwright/test` (devDependency).
- QA spawnato per: installare Playwright, configurare `playwright.config.ts`,
  scrivere `tests/e2e/{login,create-match,leaderboard}.spec.ts`, eseguirli.
- Mock mode (`VITE_AUTH_MOCK=true`) usato per il flusso login e2e (flusso B).
- Il QA report (`report.md`) andrà aggiornato con l'esito e2e prima del GATE 1.
- Phase rimane `qa-testing` fino al pass degli e2e.
