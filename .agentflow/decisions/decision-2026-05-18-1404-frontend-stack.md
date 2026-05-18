---
id: decision-001
type: decision
status: approved
topic: Frontend stack — Vue 3 vs React
date: 2026-05-18
sprint: "01"
---

## Question

Lo scaffold attuale nel repo è un'app Tauri v2 con Vue 3, ma il briefing
`briefings/foosball-tauri.md` richiede esplicitamente React + TypeScript + Vite.
Quale stack uso per il frontend?

## User Response

Vue 3 (tieni lo scaffold). Mantengo lo scaffold Vue esistente e adatto il
briefing a Vue 3 + TanStack Query (Vue Query).

## Impact

Tutto il team lavorerà su **Vue 3** invece di React. Lo scaffold Tauri v2 +
Vue 3 + Vite esistente (`package.json`, `src/App.vue`, `src/main.ts`) viene
mantenuto. TanStack Query sarà usato nella sua variante `@tanstack/vue-query`.
Il briefing tech_stack che cita "React" è da considerarsi superato da questa
decisione. Architect e Designer devono produrre spec/componenti per Vue 3
(Composition API, `<script setup>`). Le skill di stack da cercare sono per
Vue/Tauri, non React.
