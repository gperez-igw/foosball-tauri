---
id: retrospective-01
type: retrospective
project: foosball-tauri
sprint: 1
created_by: pm
created_at: 2026-05-19
status: complete
---

# Sprint-01 Retrospective — foosball-tauri

## Sprint Goal (recap)

MVP completo dell'app Foosball mobile (Tauri v2 + Vue 3): setup stack, auth Azure
SSO flusso B, flussi partita/conferma/leaderboard/profilo, UI admin, gestione errori,
test. Tutti i P0/P1/P2 del backlog. **Esito: goal raggiunto.**

## What Went Well

**Designer**
- Design system "Field Glow" approvato al primo giro (decision-003), token coerenti.
- Code review e QA hanno confermato fedeltà token 100% — zero finding UX/UI di fedeltà.

**Prototyper**
- Prototipo HTML/CSS approvato al primo giro (decision-004), ha de-rischiato le specs.

**Architect**
- Specs (api.yaml, schema.sql, ui-components.md, test-criteria.md) approvate al primo giro.
- Milestone review: 64/64 check conformi, deviazioni classificate con precisione.
- Documentazione (README, API.md, DEPLOYMENT.md) completa e accurata.

**Frontend (frontend-ui + frontend-api)**
- Implementazione ampia (9 viste, 22 componenti, 11 moduli API, 3 store, 9 composable)
  con qualità alta: token storage, PKCE, pattern Vue 3.5, disciplina TanStack Query corretti.
- Fix del code review eseguite con precisione: tutti gli 11 finding risolti in 2 passate,
  zero regressioni.

**Code Reviewer**
- Review iniziale rigorosa: ha intercettato 1 AUTO-REJECT e 1 feature funzionalmente rotta
  (PlayerPicker) che i test unit non avevano colto. Re-review puntuale.

**QA**
- Verifica conformità spec dettagliata; ha rilevato il gap del gate e2e TEST-2 invece di
  ignorarlo. Implementazione e2e Playwright pulita (9/9 pass) in mock mode.

## What Could Improve

**Architect**
- `AdminLayout` previsto nelle specs ma non necessario nell'implementazione — la spec ha
  introdotto un layout poi rimasto inutilizzato. Specs più aderenti al fabbisogno reale.
- `GET /users` mancante in api.yaml: gap noto ma ha forzato un workaround via cache scan.

**Frontend**
- `useUsers.ts` consegnato con il corpo del loop vuoto (PlayerPicker rotto) e
  `AdminOverrideDialog` con stato `isSaving` mai attivato: bug funzionali sfuggiti
  all'autoverifica e ai test unit. Serve più copertura comportamentale, non solo di esistenza.
- AUTO-REJECT (listener senza cleanup) evitabile con una checklist pre-consegna.

**QA**
- I 3 e2e obbligatori (TEST-2) non erano nel test-run iniziale: il gate e2e andava
  pianificato fin dal test-plan, non scoperto a valle.
- Alcuni test unit dell'auth (1/3/4) erano "shallow" (existence check) — segnalato da N-4.

**PM**
- Il gate e2e mancante è emerso solo a fine QA: il PM doveva verificare il test-plan
  contro test-criteria.md §TEST-2 prima del test-run.

## Time Breakdown (per fase)

| Fase | Periodo | Note |
|------|---------|------|
| Setup + Design + Prototipo | 2026-05-18 | Stack, design system, prototipo — tutti approvati al 1° giro |
| Specs (Architect) | 2026-05-18 | api.yaml, schema.sql, ui-components.md, test-criteria.md |
| Implementazione | 2026-05-18 | 2 implementer frontend, 2 milestone |
| Code Review + fix | 2026-05-18 → 05-19 | 11 finding, 2 passate di fix, re-review APPROVED |
| QA (unit + build + e2e) | 2026-05-19 | 97/97 unit, build PASS, 9/9 e2e Playwright |
| Architect Review + Docs | 2026-05-19 | PROCEED; README + API + DEPLOYMENT |

## Issues Encountered & Resolution

1. **cr-001** — auth mobile dipende dall'endpoint `POST /connect/exchange` del backend
   foosball-api, non ancora disponibile. → Mitigato con `VITE_AUTH_MOCK=true`. CR resta
   aperto come dipendenza cross-progetto.
2. **Code Review Request Changes** (11 finding, 1 AUTO-REJECT, 2 Critical) → fix in 2
   passate, re-review APPROVED, zero regressioni.
3. **Gate e2e TEST-2 mancante** → decisione utente (decision-2026-05-19-0810): implementare
   gli e2e prima della chiusura. Risolto: 9/9 e2e Playwright PASS.

## Suggestions for Next Sprint

- Il PM verifica il test-plan QA contro `test-criteria.md` PRIMA del test-run.
- Frontend adotta una checklist pre-consegna (cleanup listener/timer, loop non vuoti,
  stati loading effettivamente cablati).
- Aumentare i test comportamentali (non solo existence check) sui path auth.
- Backlog sprint-02: implementare `POST /connect/exchange` e `GET /users` lato foosball-api
  (sblocca auth reale + PlayerPicker completo); rimuovere `VITE_AUTH_MOCK`.
- Valutare rimozione definitiva di `AdminLayout.vue` o suo utilizzo effettivo.
