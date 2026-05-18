---
id: bugs-team-01
type: bugs
project: foosball-tauri
team: team-01
updated: 2026-05-18
---

# Shared Bugs — Team 01

## BUG-001

**Status**: resolved
**Area**: frontend-ui
**Filed by**: frontend-api
**Date**: 2026-05-18
**Title**: Missing `/logo.svg` asset causes Vite build failure

**Description**:
`src/views/LoginView.vue` (frontend-ui ownership) references `/logo.svg` at build time:
```
<img src="/logo.svg" ... />
```
The file does not exist in `public/`. This causes Vite Rollup to fail:
```
[vite]: Rollup failed to resolve import "/logo.svg" from
"/workspaces/foosball-tauri/src/views/LoginView.vue?vue&type=script&setup=true&lang.ts"
```

**Impact**: `npm run build` fails entirely. vue-tsc passes clean.

**Fix**: frontend-ui agent must add `public/logo.svg` (or update the img src to point to an existing asset).

---

## BUG-002

**Status**: resolved
**Area**: frontend-ui / QA
**Filed by**: frontend-api
**Date**: 2026-05-18
**Title**: `BottomNav.spec.ts` TypeScript errors block `vue-tsc --noEmit` in build

**Description**:
`src/__tests__/components/BottomNav.spec.ts` has 4 TypeScript errors that cause `vue-tsc --noEmit` (part of `npm run build`) to fail:
- Line 5: `'beforeEach' is declared but its value is never read` (TS6133)
- Line 12: `'initialPath' is declared but its value is never read` (TS6133)
- Line 49: `Cannot assign to 'isAdmin' because it is a read-only property` (TS2540)
- Line 108: same TS2540 for `isAdmin`

**Impact**: `npm run build` fails at vue-tsc step.

**Fix**: The `isAdmin` write issue likely requires using `createTestingPinia({ initialState: { auth: { user: { isAdmin: true } } } })` pattern instead of direct property assignment. The unused vars need to be removed.
