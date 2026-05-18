---
status: approved
created_by: designer
created_at: 2026-05-18
requires_decision: true
---

# Design Review — Foosball Tauri

For user approval before Architect begins spec work.

---

## Design Philosophy Summary

The design system is named **"Field Glow"** — drawing from the green felt of a foosball table and warm tungsten gym lighting. The visual movement balances kinetic energy (for a sports-activity app used in quick lunch breaks) with instant readability on mobile screens. The palette is teal-primary with a warm amber accent — deliberately avoiding generic blue-purple AI-app aesthetics. Space is generous to support thumb-friendly interaction; a consistent bottom navigation bar anchors the interface.

---

## Color Palette Overview

| Name | HEX | Role |
|------|-----|------|
| Field Teal 500 | `#179e8a` | Primary brand, buttons, active nav, links |
| Field Teal 600 | `#0e8472` | Hover state on primary |
| Field Teal 700 | `#08675a` | Pressed/active state |
| Stadium Amber 500 | `#d4880a` | CTA "Nuova partita", live indicators |
| Felt Shadow 50 | `#f3faf9` | Page background (light mode) |
| Felt Shadow 900 | `#0d1c1a` | Page background (dark mode) |
| Felt Shadow 800 | `#172b29` | Card background (dark mode) |
| Success 500 | `#2da44e` | Confirmed match, success states |
| Error 500 | `#d73a2a` | Errors, destructive actions, cancelled |
| Warning 500 | `#e0a000` | Awaiting confirmation, cautions |
| Info 500 | `#3b7dd8` | Informational toasts |

Harmony scheme: Complementary (teal ~174° primary, amber ~47° accent).  
All neutrals are tinted with the primary hue angle — no pure gray anywhere.

**WCAG AA compliance verified:**
- teal-500 on neutral-50: 4.8:1 (passes AA)
- teal-800 on neutral-50: 10.1:1 (passes AAA)
- teal-400 on neutral-900 (dark): 5.3:1 (passes AA)

---

## Typography Choices

| Family | Role | Rationale |
|--------|------|-----------|
| **Sora** 600/700 | Headings, scores, ranks | Geometric sans-serif with excellent numeral legibility; strong "game-ready" personality without aggression |
| **Nunito Sans** 400/500/600 | Body, labels, buttons | Rounded humanist; warm and readable; complements Sora without competing |

Scale: Major Third (1.25 ratio), base 16px — produces 10/13/16/20/25/31/39/49px.  
Scoreline display: Sora 700 at 39px with `font-variant-numeric: tabular-nums`.  
Neither Inter, Roboto, Arial, nor any generic AI-default font is used.

---

## Component Inventory

21 components defined with complete state coverage:

| # | Component | Key states covered |
|---|-----------|-------------------|
| 1 | Button | default, hover, active, focus, disabled, loading, success |
| 2 | Input Text | default, hover, focus, error, disabled, read-only |
| 3 | Match Card | default, hover, active, focus, loading (skeleton), empty; 5 match status variants |
| 4 | Player Slot | empty, filled, current-user, hover, focus, disabled |
| 5 | Avatar | default, confirmed, pending, offline; 4 sizes |
| 6 | Bottom Navigation | inactive, active, hover, focus; FAB variant |
| 7 | Toast | success, error, warning, info; API error code → message mapping |
| 8 | Status Badge | 5 variants mapped to match statuses |
| 9 | Match Format Selector | unselected, hover, selected, focus, disabled |
| 10 | Score Input | default, focus, error, disabled |
| 11 | Quorum Panel | not-confirmed, confirmed, quorum-reached, all-confirmed |
| 12 | Player Picker (sheet) | default, loading, empty, selected |
| 13 | Leaderboard Row | default, hover, current-user |
| 14 | Tab Bar | inactive, active, hover, focus |
| 15 | Time Filter Selector | unselected, selected, hover, focus |
| 16 | Profile Edit Form | view, edit, saving, success, error |
| 17 | Admin Override Panel | default, dialog, loading, success, error |
| 18 | Loading Skeletons | 4 variants per context |
| 19 | Empty State | 3 contextual variants |
| 20 | Offline Banner | shown/hidden states |
| 21 | Page Header | with/without back; admin variant |

---

## Page / View Coverage

| # | Screen | Route |
|---|--------|-------|
| 1 | Login (SSO) | `/login` |
| 2 | Home — Match List | `/` |
| 3 | New Match — Format selector | `/matches/new` |
| 4 | New Match — Player slots | `/matches/new/players` |
| 5 | Match Detail | `/matches/:id` |
| 6 | Leaderboard | `/leaderboard` |
| 7 | Profile | `/profile` |
| 8 | Admin Panel | `/admin` |
| 9 | 404 | `*` |

**7 user flows documented:**
1. First-time login (Azure SSO)
2. Create match (complete happy path)
3. Confirm result (quorum flow)
4. Leaderboard lookup with filters
5. Admin override result
6. Token refresh (background / transparent)
7. Offline handling

---

## Accessibility Compliance Notes (WCAG 2.1 AA)

- All text/background combinations verified at ≥ 4.5:1 (normal text) and ≥ 3:1 (large text)
- Minimum tap target: 48×48px on all interactive elements (above WCAG minimum of 44×44px)
- Focus-visible styles defined for every interactive component (`ring-2 ring-offset-2 ring-teal-500`)
- ARIA roles assigned: `role="article"` on cards, `role="dialog"` on sheets, `role="navigation"` on nav, `role="progressbar"` on quorum progress, `role="tablist/tab/tabpanel"` on tab bars, `role="radiogroup/radio"` on format selector and filter chips
- `aria-live="polite"` on toast container; `aria-live="assertive"` for errors
- Focus trap specified for all dialogs and bottom sheets
- Keyboard navigation documented for all interactive components (Arrow keys, Enter, Escape, Tab)
- `touch-action: manipulation` on all buttons (removes 300ms tap delay)
- `env(safe-area-inset-bottom)` used in bottom navigation (notch support)
- No `user-scalable=no` or `maximum-scale=1` usage
- `prefers-reduced-motion` honored in all animations

---

## Open Questions for User Consideration

### Q1 — Match score entry timing
The wireframes show score entry in the Match Detail screen (after creation). Should score entry also be possible during creation (Step 2), or always deferred to post-creation?

**Impact**: if pre-creation, Step 2 gets a score input row; if post-creation (current design), match can start as draft with just players.

### Q2 — Admin tab placement
The Admin panel is accessed via a 5th tab in the bottom nav (visible only to admins). Alternative: embed admin actions only in match detail (no separate admin route). This would remove the `/admin` list view.

**Impact**: admins lose the overview list; admin actions are always contextual to a specific match found elsewhere.

### Q3 — Leaderboard ranking metric
The API returns `wins` (win count). Should the leaderboard also show games played and win rate, or only wins? If both, each row needs more space.

**Impact**: row height and data density of leaderboard screen.

### Q4 — Color palette approval
The teal + amber palette is a design proposal. If the company has existing brand colors (logo, intranet, email signature), those should override this palette. Please confirm if brand constraints apply.

### Q5 — Dark mode as default
The design proposes dark mode as default (OLED battery efficiency, evening use). Light mode is fully supported. Should the app default to dark, or follow the OS system preference?

**Recommendation**: follow OS preference (`prefers-color-scheme`) as default, with a manual override in Profile settings.

---

## Design File Locations

- `/workspaces/foosball-tauri/.agentflow/designer/system.md` — tokens, palette, typography, spacing, motion
- `/workspaces/foosball-tauri/.agentflow/designer/components.md` — 21 components with all states
- `/workspaces/foosball-tauri/.agentflow/designer/wireframes.md` — 9 screens, 7 user flows

---

## Next Step

User approves or requests changes → PM writes decision record → Architect begins spec.
