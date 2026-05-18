---
project: foosball-tauri
phase: specs
status: active
mode: sprint
current_sprint: 1
current_branch: main
updated: 2026-05-18
---

## Current State
Phase: Specs (sprint-01) — Architect (mode specs) produce ui-components.md e
test-criteria.md e aggiorna la sezione auth di architecture.md (flusso B).
Setup architettura, design e prototipo approvati. Sprint-01 pianificato.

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
- Architect (mode specs) — produce ui-components.md, test-criteria.md

## Decisions Made
- decision-2026-05-18-1404-frontend-stack.md — Vue 3 invece di React
- decision-2026-05-18-1409-stack-skills.md — Pinia + TanStack Query, PrimeVue + Tailwind
- decision-2026-05-18-1421-design-approval.md — design approvato; score in creazione, tab admin, leaderboard 3 metriche
- decision-2026-05-18-1450-prototype-approval.md — prototipo approvato
- decision-2026-05-18-1512-architecture-auth-flow.md — arch approvata, leaderboard placeholder, auth flusso B

## Next Steps
- Attendere Architect specs → presentare review.md all'utente
- Implementazione sprint-01 (frontend-ui + frontend-api)

## Blockers
- cr-001: auth mobile dipende dal backend foosball-api (mitigato con mock)

## Blockers
- Nessuno
