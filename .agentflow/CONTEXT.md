---
project: foosball-tauri
phase: qa-testing
status: active
mode: sprint
current_sprint: 1
current_branch: sprint-01
updated: 2026-05-19
---

## Current State
Phase: Sprint-01 QA — unit gate PASS (97/97), build PASS, spec conforme.
Gate e2e TEST-2 aperto: QA spawnato per implementare i 3 test Playwright
obbligatori (login, create-match, leaderboard) prima della chiusura sprint.

## Completed
- Briefing letto e copiato in `.agentflow/briefing.md` (2026-05-18)
- Struttura `.agentflow/` creata (2026-05-18)
- Decisione stack frontend: Vue 3 (decision-001, 2026-05-18)
- Decisione aggiunte stack + skill: Pinia, PrimeVue (decision-002, 2026-05-18)
- Skill installate: vue, tauri-v2, pinia, primevue
- pm/setup.md e pm/backlog.md scritti
- Design system "Field Glow" prodotto e APPROVATO (decision-003, 2026-05-18)
- Prototipo HTML/CSS prodotto e APPROVATO (decision-004, 2026-05-18)
- Setup architettura prodotto e APPROVATO (decision-005, 2026-05-18)
- cr-001 aperto — dipendenza backend per auth mobile (flusso B)
- Sprint-01 pianificato — plan.md scritto

## Active Agents
- qa (qa) — implementazione 3 test e2e Playwright (TEST-2)

## Decisions Made
- decision-2026-05-18-1404-frontend-stack.md — Vue 3 invece di React
- decision-2026-05-18-1409-stack-skills.md — Pinia + TanStack Query, PrimeVue + Tailwind
- decision-2026-05-18-1421-design-approval.md — design approvato; score in creazione, tab admin, leaderboard 3 metriche
- decision-2026-05-18-1450-prototype-approval.md — prototipo approvato
- decision-2026-05-18-1512-architecture-auth-flow.md — arch approvata, leaderboard placeholder, auth flusso B
- decision-2026-05-18-1527-sprint01-specs-approval.md — spec sprint-01 approvate

## Next Steps
- Re-review Code Reviewer → se approved → QA test-run → Architect review
- Documentazione → sprint close (4 gate) → PR

## Blockers
- cr-001: auth mobile dipende dal backend foosball-api (mitigato con mock)
