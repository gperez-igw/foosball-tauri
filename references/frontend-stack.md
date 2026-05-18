# Frontend Stack Reference — Vue 3 + PrimeVue + TailwindCSS

Stack: Vue 3.5 + Composition API `<script setup lang="ts">` + Vite + PrimeVue (unstyled) + TailwindCSS

---

## Vue 3 Composition API Patterns

### CORRECT — defineProps with TypeScript generics
```vue
<script setup lang="ts">
const props = defineProps<{ matchId: number; status: string }>()
</script>
```

### AVOID — do NOT destructure props directly (loses reactivity)
```vue
<!-- BAD: title loses reactivity when prop changes -->
const { title } = defineProps<{ title: string }>()
// GOOD: use props.title or toRef(props, 'title')
```

### CORRECT — storeToRefs for Pinia state in components
```vue
<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
const { user, isAuthenticated } = storeToRefs(auth) // reactive
const { logout } = auth // actions: destructure directly, they are bound
</script>
```

### AVOID — passing `.value` to composables loses reactivity
```ts
// BAD
const id = matchId.value  // loses reactivity
const result = useMatchQuery(id)
// GOOD
const result = useMatchQuery(matchId) // pass the ref
```

### CORRECT — defineModel for two-way binding (Vue 3.4+)
```vue
<script setup lang="ts">
const model = defineModel<string>({ required: true })
</script>
<template><input v-model="model" /></template>
```

---

## TanStack Query (vue-query) Patterns

### CORRECT — useQuery with typed data
```ts
import { useQuery } from '@tanstack/vue-query'
const { data, isPending, isError } = useQuery({
  queryKey: ['leaderboard', filter],
  queryFn: () => api.leaderboard.getUsers({ filter: filter.value }),
  staleTime: 5 * 60 * 1000,
})
```

### CORRECT — invalidateQueries after mutation
```ts
import { useMutation, useQueryClient } from '@tanstack/vue-query'
const queryClient = useQueryClient()
const { mutate } = useMutation({
  mutationFn: (data) => api.matches.confirm(data),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['matches'] }),
})
```

### AVOID — do NOT put server state in Pinia
Pinia is for CLIENT state only (auth session, theme, UI flags).
Server data (matches, leaderboard, users) lives in TanStack Query cache.

### Query key conventions
```ts
['matches']               // list
['matches', matchId]      // single match
['leaderboard', 'users', filter]  // leaderboard with filter
['leaderboard', 'pairs', filter]
['auth', 'me']            // current user profile
```

---

## PrimeVue Unstyled Mode Patterns

### CORRECT — unstyled + pass-through config
```ts
// src/primevue-pt.ts — import and apply globally
app.use(PrimeVue, { unstyled: true, pt: ptConfig })
```

### AVOID — do NOT import PrimeVue default theme (Aura/Lara/Nora)
This project uses PrimeVue in unstyled mode. Importing a theme breaks layout.
```ts
// BAD: import Aura from '@primeuix/themes/aura'
// GOOD: no theme import; all styling via ptConfig pass-through
```

### CORRECT — pt prop inline for local overrides
```vue
<Button :pt="{ root: 'my-custom-class' }" label="Save" />
```

### PrimeVue Dialog as bottom sheet
```vue
<Dialog position="bottom" :draggable="false" :pt="ptConfig.dialog">
```

---

## TailwindCSS Mobile-First Patterns

### CORRECT — mobile default, then up
```html
<!-- Mobile: full-width; tablet+: half-width -->
<div class="w-full sm:w-1/2">
```

### CORRECT — safe area insets for mobile
```html
<nav class="fixed bottom-0 left-0 right-0 pb-[env(safe-area-inset-bottom)]">
```

### AVOID — do NOT use arbitrary spacing outside the 4px grid
```html
<!-- BAD -->  <div class="p-[13px]">
<!-- GOOD --> <div class="p-3">  (12px = 3×4px)
```

### Dark mode: class strategy
```ts
// tailwind.config.js
module.exports = { darkMode: 'class', ... }
// Apply dark: variants; toggle by adding/removing 'dark' class on <html>
```

---

## Common Vue 3 + Vite Pitfalls

| Pitfall | Fix |
|---------|-----|
| `ref.value` in template | In `<template>`, Vue auto-unwraps refs — omit `.value` |
| Async composable not awaited | Use `Suspense` or handle loading state explicitly |
| `v-html` without sanitize | Never use `v-html`; if needed, sanitize with DOMPurify first |
| `watch` not running on mount | Use `{ immediate: true }` or `watchEffect` |
| `computed` mutated directly | computed is read-only; use writable computed if needed |
| Dynamic component not imported | Use `defineAsyncComponent` for lazy-loaded components |
