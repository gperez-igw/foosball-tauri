---
id: decision-002
type: decision
status: approved
topic: Aggiunte di stack (Pinia, PrimeVue) e skill da installare
date: 2026-05-18
sprint: "01"
---

## Question

1. Quali skill di stack installare per il team?
2. Pinia e PrimeVue sono stati aggiunti dall'utente — come cambiano lo stack?
   - State/API: Pinia, TanStack Query, o entrambi?
   - PrimeVue come si combina con TailwindCSS?

## User Response

**Skill da installare**: Vue (antfu/skills@vue), Tauri v2
(nodnarbnitram/claude-code-extensions@tauri-v2), TailwindCSS mobile-first
(josiahsiegel/claude-plugin-marketplace@tailwindcss-mobile-first), Pinia
(antfu/skills@pinia), PrimeVue (kindy/skills@primevue).

**State/API**: Pinia + TanStack Query — Pinia per stato client (sessione,
tema, UI), `@tanstack/vue-query` per server-state e caching API.

**UI components**: PrimeVue + Tailwind utility — componenti PrimeVue per
widget complessi (form, dialog, dropdown), Tailwind per layout e utility.

## Impact

Stack finale confermato: **Tauri v2 + Vue 3 + Vite + Pinia + TanStack Query
(@tanstack/vue-query) + PrimeVue + TailwindCSS**.

- Pinia va aggiunto come dipendenza per lo stato client; vue-query resta per
  il server-state (requisito briefing mantenuto).
- PrimeVue va aggiunto come libreria componenti, usata in modalità
  unstyled/Tailwind pass-through per coesistere con Tailwind utility.
- Designer: il design system deve definire token Tailwind + come PrimeVue
  viene tematizzato (pass-through) — non basarsi sul tema PrimeVue default.
- Architect: includere Pinia + PrimeVue nell'architettura; valutare il
  PrimeVue MCP server.
- Skill installate in `.claude/skills/` come riferimento per gli agenti.
