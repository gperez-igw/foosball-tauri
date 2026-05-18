---
id: decision-006
type: decision
status: approved
topic: Approvazione spec sprint-01
date: 2026-05-18
sprint: "01"
---

## Question

Approvi le spec di sprint-01 (9 viste, 18 componenti, 8 composable, 3 store,
50+ test case) per avviare l'implementazione? Le dipendenze esterne cr-001
(`POST /connect/exchange`) e user-search gap sono gestite con mock/workaround.

## User Response

Approvo.

## Impact

Spec sprint-01 approvate. Si procede:
- Creazione branch `sprint-01`.
- Creazione team sprint-01 (TeamCreate) e task graph.
- Spawn implementer frontend-api e frontend-ui in parallelo.
- PM trasmette cr-001 e il gap user-search al team foosball-api come richieste
  cross-progetto.
- Auth e PlayerPicker implementati con mock/workaround documentati nelle spec.
