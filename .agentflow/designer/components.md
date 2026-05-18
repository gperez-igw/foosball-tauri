---
status: draft
created_by: designer
created_at: 2026-05-18
requires_decision: false
---

# Component Inventory — Foosball Tauri

All components use PrimeVue in unstyled mode with Tailwind pass-through.
Token references use names defined in `system.md`.

---

## Conventions

- All interactive elements: min-height 48px, min-width 48px (tap target).
- Focus: `focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500`.
- Disabled: `opacity-50 cursor-not-allowed pointer-events-none`.
- Transitions: `transition-colors duration-150 ease-out` unless noted.
- Dark mode: all components use `dark:` Tailwind variants or CSS variable tokens.

---

## 1. Button

**PrimeVue component**: `<Button>` — unstyled, pass-through from `ptConfig.button`.

### Variants

| Variant | Class basis | When |
|---------|------------|------|
| Primary (filled) | `bg-teal-500 text-white` | Main action per page |
| Outlined | `border border-teal-500 text-teal-500` | Secondary actions |
| Ghost/Text | `text-teal-500 bg-transparent` | Tertiary, cancel |
| Accent | `bg-amber-500 text-white` | "Nuova partita" CTA |
| Danger | `bg-error-500 text-white` | Destructive (admin delete) |

### Sizes

| Size | Height | Padding | Text | Min-width |
|------|--------|---------|------|-----------|
| sm | 36px (`h-9`) | `px-3` | `text-sm` (14px) | 80px |
| md (default) | 48px (`h-12`) | `px-5` | `text-base` (16px) | 96px |
| lg | 56px (`h-14`) | `px-6` | `text-lg` (18px) | 120px |
| fluid | 48px | `px-5` | `text-base` | `w-full` |

Note: md is 48px (not 40px) to ensure minimum 48px tap target on mobile.

### States

| State | Visual |
|-------|--------|
| Default | Base color as above |
| Hover | Primary: `bg-teal-600`; Outlined: `bg-teal-50 dark:bg-teal-900`; Accent: `bg-amber-600` |
| Active/Pressed | `scale-[0.97]` + one step darker (`teal-700`, `amber-600`) |
| Focus-visible | `ring-2 ring-offset-2 ring-teal-500` |
| Disabled | `opacity-50 cursor-not-allowed` — no pointer events |
| Loading | Spinner icon replaces label; same bg; `cursor-wait`; label hidden or "…" |
| Success | Momentary checkmark icon; bg shifts to `success-500` for 1.5s then resets |

### Interaction
- `touch-action: manipulation` to prevent 300ms delay.
- Loading state: submit button stays enabled until request fires, then shows spinner.
- `<button type="button">` for actions; `<button type="submit">` in forms.

### Accessibility
- `aria-label` required when no text label (icon-only buttons).
- `aria-busy="true"` during loading state.
- `aria-disabled="true"` mirrors disabled state for screen readers.

### Responsive
- Below 640px: fluid width in forms (`w-full`); icon-only buttons maintain 48×48px.
- Icon-only variant: `w-12 h-12 rounded-full` with `aria-label`.

---

## 2. Input Text

**PrimeVue component**: `<InputText>` — unstyled pass-through.

### Anatomy
- Label: always above, `text-sm font-medium text-neutral-600 dark:text-neutral-300 mb-1`
- Input: `h-12 px-4 rounded-lg border border-neutral-200 dark:border-neutral-700`
- Helper text: below, `text-xs text-neutral-400 mt-1`
- Error message: below, `text-xs text-error-500 mt-1` with error icon prefix

### States

| State | Border | Ring | Background |
|-------|--------|------|------------|
| Default | `border-neutral-200` | none | `bg-transparent` |
| Hover | `border-neutral-300` | none | `bg-neutral-50` |
| Focus | `border-transparent` | `ring-2 ring-teal-500` | `bg-white dark:bg-neutral-800` |
| Error | `border-error-500` | `ring-1 ring-error-500` | `bg-error-100 dark:bg-error-900/20` |
| Disabled | `border-neutral-200 opacity-50` | none | `bg-neutral-100` |
| Read-only | `border-neutral-200` | none | `bg-neutral-50 cursor-default` |

### Dimensions
- Height: 48px (`h-12`)
- Padding: `px-4` (16px horizontal)
- Border radius: `rounded-lg` (8px)
- Full width by default in forms

### Accessibility
- Every input has a visible `<label>` with matching `for`/`id`.
- Placeholder is supplementary only — never the only label.
- `autocomplete` attribute always set to appropriate value.
- `inputmode` set based on type (numeric, email, etc.).
- Error messages use `role="alert"` for live announcement.
- No `onPaste` prevention.

### Responsive
- Full width (`w-full`) on all breakpoints in form context.

---

## 3. Match Card

Custom component. Displays a match summary with status, score, players, and confirmation.

### Anatomy
```
┌──────────────────────────────────────┐
│ [badge: status]          [score/dot] │
│ Squadra A   X : Y   Squadra B        │
│ [avatar][avatar]   [avatar][avatar]  │
│ [confirm chip row]       [timestamp] │
└──────────────────────────────────────┘
```

### Variants

| Variant | Usage |
|---------|-------|
| Default | partita confermata — static, read-only |
| Awaiting | awaiting_confirmation — shows quorum progress |
| Draft | draft/playing — no score, slot indicators |
| Compact | used inside list (reduced padding) |
| Admin | adds overflow menu (⋯) in top-right corner |

### Dimensions
- Padding: `p-4` (16px)
- Border radius: `rounded-xl` (12px) — elevated from standard to feel playful
- Shadow: `shadow-sm` default; `shadow` when focused/selected
- Min-height: 96px

### States

| State | Visual |
|-------|--------|
| Default | `bg-neutral-100 dark:bg-neutral-800 shadow-sm` |
| Hover | `bg-white dark:bg-neutral-700 shadow` — `cursor-pointer` |
| Active/pressed | `scale-[0.98]` on tap |
| Focus (keyboard) | `ring-2 ring-teal-500 ring-offset-2` |
| Selected | `border-2 border-teal-500 bg-teal-50 dark:bg-teal-900/20` |
| Loading (skeleton) | `animate-pulse bg-neutral-200 dark:bg-neutral-700` |
| Empty | empty state component (see GlobalStates) |

### Status Badges

| Match status | Badge color | Label |
|-------------|-------------|-------|
| draft | neutral-300 bg | "Bozza" |
| playing | warning-100 text-warning-500 | "In corso" + animated dot |
| awaiting_confirmation | warning-100 text-warning-500 | "Attende conferma" |
| confirmed | success-100 text-success-500 | "Confermata" |
| cancelled | error-100 text-error-500 | "Annullata" |

### Score Display
- `font-heading text-4xl font-bold tabular-nums` (39px, Sora 700)
- Separator ":" in `text-neutral-300`
- Hidden when no score yet (draft/playing state)

### Quorum Progress (awaiting state)
- Row of avatar chips: confirmed = teal-500 bg; pending = neutral-200 bg
- Label: "2 di 3 conferme" in `text-sm text-neutral-500`
- Full progress bar: `bg-teal-500` fill, `transition-all duration-500`

### Accessibility
- `role="article"` on card container
- Status badge: `aria-label="Stato: Confermata"`
- Score: `aria-label="Risultato: 5 a 3"`
- Interactive card: `role="button" tabindex="0"` if entire card is tappable

### Responsive
- Mobile: full-width, stacked avatar row
- Tablet+: max-width 480px, 2-column grid

---

## 4. Player Slot

Used in match creation and detail views. Represents a team slot (filled or empty).

### Anatomy
```
┌──────────────────────┐
│  [avatar or + icon]  │
│  "Mario R." or       │
│  "Aggiungi giocatore"│
└──────────────────────┘
```

### Variants
- Empty slot: `border-2 border-dashed border-neutral-200 text-neutral-400`
- Filled slot: `bg-neutral-100 dark:bg-neutral-800 border border-neutral-200`
- Current user slot: `bg-teal-50 border-2 border-teal-500`

### Dimensions
- Width: fluid, min 80px
- Height: 80px
- Border radius: `rounded-xl` (12px)
- Tap area: full card = 80×80px min

### States
| State | Visual |
|-------|--------|
| Empty | Dashed border, `+` icon in `text-neutral-300`, label "Aggiungi" |
| Filled | Avatar initial circle + display name |
| Current user | Teal border, teal avatar bg |
| Hover (empty) | `bg-teal-50 border-teal-300` |
| Hover (filled) | Subtle `shadow` lift |
| Focus-visible | `ring-2 ring-teal-500` |
| Disabled | `opacity-50 pointer-events-none` (slot locked post-confirmation) |

### Accessibility
- Empty slot: `aria-label="Slot vuoto. Premi per aggiungere un giocatore."`
- Filled slot: `aria-label="Mario Rossi — Squadra A, Slot 1"`
- `role="button"` if interactive

---

## 5. Avatar

Circular user identifier — initials with background color derived from user ID.

### Variants
| Size | Diameter | Text size | Usage |
|------|---------|-----------|-------|
| xs | 24px | `text-[10px]` | Quorum progress row |
| sm | 32px | `text-xs` | Match card player row |
| md | 48px | `text-base` | Profile header, player slot |
| lg | 64px | `text-xl` | Profile page, top of sheet |

### States
- Default: colored bg (deterministic from user ID), white initials
- Confirmed (quorum): `ring-2 ring-success-500`
- Pending: `ring-2 ring-neutral-300`
- Offline/unknown: neutral-300 bg, `?` initials

### Accessibility
- `role="img"` with `aria-label="[displayName] — avatar"`

---

## 6. Bottom Navigation Bar

Fixed bottom navigation — the primary navigation pattern on mobile.

### Anatomy
```
┌─────────────────────────────────────────────────┐
│  [Home]    [Classifica]  [+ Partita]  [Profilo] │
│  icon+label  icon+label   FAB-style   icon+label│
└─────────────────────────────────────────────────┘
     Safe area inset bottom respected
```

### Dimensions
- Height: 64px (+ `env(safe-area-inset-bottom)`)
- Each tab: 25% width, min 48×48px tap area
- Icon: 24px; Label: 13px (`text-xs`, Nunito Sans 500)
- FAB "Nuova partita" tab: elevated pill `bg-amber-500` 48px circle

### Items
| Tab | Icon | Route |
|-----|------|-------|
| Home | home icon | `/` |
| Classifica | trophy icon | `/leaderboard` |
| + Nuova | plus icon (amber FAB) | triggers bottom sheet |
| Profilo | person icon | `/profile` |

Admin users see a 5th tab (or overflow) for Admin panel.

### States
| State | Icon | Label |
|-------|------|-------|
| Inactive | `text-neutral-400` | `text-neutral-400` |
| Active | `text-teal-500` | `text-teal-500 font-semibold` |
| Hover (pointer device) | `text-teal-400` | `text-teal-400` |
| Focus-visible | `ring-2 ring-teal-500 rounded-lg` |
| FAB default | `bg-amber-500 text-white shadow` |
| FAB hover | `bg-amber-600 shadow-lg` |
| FAB active | `scale-95` |

### Accessibility
- `<nav role="navigation" aria-label="Navigazione principale">`
- Active tab: `aria-current="page"`
- Each tab: `<a>` element with descriptive text or `aria-label`

### Responsive
- Hidden on desktop (`lg:hidden`) — replaced by sidebar navigation
- `position: fixed; bottom: 0; left: 0; right: 0; z-index: 50`
- `padding-bottom: env(safe-area-inset-bottom)` for notched devices

---

## 7. Toast Notification

**PrimeVue component**: `<Toast>` — unstyled pass-through.

### Variants

| Type | Icon | Color | Dismiss |
|------|------|-------|---------|
| Success | check-circle | `bg-success-500 text-white` | Auto 4s + X |
| Error | x-circle | `bg-error-500 text-white` | Manual only (no auto-dismiss) |
| Warning | warning triangle | `bg-warning-500 text-neutral-900` | Auto 6s + X |
| Info | info circle | `bg-info-500 text-white` | Auto 4s + X |

### Dimensions
- Width: `min-w-72 max-w-sm` (288–384px)
- Padding: `p-4` (16px)
- Border radius: `rounded-xl` (12px)
- Gap icon-text: `gap-3` (12px)

### Placement
- Mobile: `bottom-[80px]` (above bottom nav), centered horizontally
- Desktop: `bottom-6 right-6`

### API Error Codes → Toast Messages

| API Error Code | Toast Type | Message |
|----------------|------------|---------|
| `MATCH_ALREADY_CONFIRMED` | Error | "Partita già confermata. Non puoi modificarla." |
| `INSUFFICIENT_PLAYERS` | Error | "Aggiungi tutti i giocatori prima di procedere." |
| `NOT_MATCH_PLAYER` | Error | "Non sei un giocatore di questa partita." |
| `QUORUM_NOT_REACHED` | Warning | "Quorum non ancora raggiunto." |
| Generic 500 | Error | "Errore del server. Riprova tra poco." |
| Network error | Warning | "Connessione assente. Riprova quando sei online." |

### States
- Enter: slide up + fade in, 250ms spring
- Exit: fade out, 200ms ease-in
- Stacked: max 3 visible; oldest dismissed first

### Accessibility
- `role="status"` for success/info; `role="alert"` for error/warning
- `aria-live="polite"` for success/info; `aria-live="assertive"` for errors
- Dismiss button: `aria-label="Chiudi notifica"`

---

## 8. Status Badge / Chip

Small inline indicator. Used on match cards, leaderboard rows.

### Variants
| Type | Class | Usage |
|------|-------|-------|
| Success | `bg-success-100 text-success-500` | Confirmed |
| Warning | `bg-warning-100 text-warning-500` | Awaiting |
| Error | `bg-error-100 text-error-500` | Cancelled |
| Neutral | `bg-neutral-200 text-neutral-500` | Draft |
| Primary | `bg-teal-100 text-teal-600` | Active/playing |

### Dimensions
- Height: 24px (`h-6`)
- Padding: `px-2 py-0.5`
- Border radius: `rounded-full`
- Text: `text-xs font-medium` (13px, Nunito Sans 500)

---

## 9. Match Format Selector

Used in "Crea partita" screen. Choose between 1v1 / 2v2 / 4v4.

### Anatomy
Three tappable tiles in a horizontal row (or vertical on very narrow):
```
┌─────────┐  ┌─────────┐  ┌─────────┐
│   1v1   │  │   2v2   │  │   4v4   │
│  icon   │  │  icon   │  │  icon   │
└─────────┘  └─────────┘  └─────────┘
```

### Dimensions
- Each tile: `flex-1 h-24 rounded-xl` (minimum 80×96px)
- Icon: 32px SVG
- Label: `text-xl font-heading font-semibold` (Sora 600)

### States
| State | Visual |
|-------|--------|
| Unselected | `bg-neutral-100 border-2 border-transparent text-neutral-500` |
| Hover | `bg-teal-50 border-teal-200 text-teal-600` |
| Selected | `bg-teal-100 border-2 border-teal-500 text-teal-700` |
| Focus-visible | `ring-2 ring-teal-500` |
| Disabled | `opacity-50 pointer-events-none` |

### Accessibility
- `role="radiogroup"` on container
- Each tile: `role="radio" aria-checked="true/false"`
- Keyboard: arrow keys cycle selection

---

## 10. Score Input

Numeric input pair for match result (scoreA : scoreB).

### Anatomy
```
┌─────────────────────────────────┐
│  [−] [ 5 ] [+]  :  [−] [ 3 ] [+] │
│  Squadra A        Squadra B     │
└─────────────────────────────────┘
```

### Dimensions
- Input box: 64×64px (`w-16 h-16`) — prominent for tap
- +/− buttons: 48×48px
- Text: `text-4xl font-heading font-bold tabular-nums` (Sora 700, 39px)
- Gap between the pair: `gap-4`

### States
| State | Visual |
|-------|--------|
| Default | `border-2 border-neutral-200 rounded-xl bg-neutral-50` |
| Focus | `border-teal-500 ring-2 ring-teal-500/20` |
| Error (score conflict) | `border-error-500` + error message below |
| Disabled | `opacity-50 pointer-events-none` (match already confirmed) |

### Validation
- Minimum 0, maximum 20 (reasonable foosball limit)
- Score required before confirming match
- Error shown inline: "Inserisci il punteggio prima di confermare."

### Accessibility
- `aria-label="Punteggio Squadra A"` on input
- `inputmode="numeric"` for numeric keyboard
- −/+ buttons: `aria-label="Riduci punteggio"` / `"Aumenta punteggio"`

---

## 11. Quorum Confirmation Panel

Displayed in match detail — shows who confirmed and who hasn't.

### Anatomy
```
┌──────────────────────────────────────┐
│ Conferme: 2 di 3 richieste           │
│ ████████████░░░░░  67%               │
│ [avatar M] [avatar L] [avatar ?]     │
│ Mario R.   Luca B.   In attesa       │
│                                      │
│ [ Conferma risultato ]               │  ← only if current user is a player
└──────────────────────────────────────┘
```

### Dimensions
- Container: `p-5 rounded-xl bg-neutral-100 dark:bg-neutral-800`
- Progress bar: `h-2 rounded-full bg-neutral-200` with teal-500 fill
- Avatar row: `gap-3`, xs size (24px each)
- Confirm button: fluid, accent variant

### States
| State | Visual |
|-------|--------|
| Not yet confirmed by me | Amber accent button visible |
| Already confirmed by me | Button replaced by "Hai confermato" badge (success) |
| Quorum reached | Progress bar fills teal, badge "Quorum raggiunto" |
| All confirmed | Full fill, status transitions to "confirmed" |

### Accessibility
- `aria-label="Stato conferme: 2 su 3"` on progress bar region
- `role="progressbar" aria-valuenow="2" aria-valuemax="3"`

---

## 12. User Search / Player Picker

Bottom sheet dialog for adding players to a slot. Searchable list of users.

### Anatomy
```
┌──────────────────────────────────────┐  ← bottom sheet
│ Cerca giocatore...   [X]             │
│ ─────────────────────────────────────│
│ [avatar] Mario Rossi                 │
│ [avatar] Luca Bianchi                │
│ [avatar] Anna Verdi                  │
│ ...                                  │
└──────────────────────────────────────┘
```

### Dimensions
- Bottom sheet max-height: 70vh
- Handle bar: 4×32px `rounded-full bg-neutral-300` centered
- Search input: full-width, 48px, inside sheet
- List items: 64px height, `px-4`, full-width tappable

### States
- Search: debounced 300ms, skeleton placeholder during fetch
- Empty: "Nessun utente trovato" with illustration
- Selected: checkmark on right, `bg-teal-50 text-teal-700`
- Loading: 4 skeleton rows

### Accessibility
- `role="dialog" aria-label="Seleziona giocatore"`
- Search input: `aria-label="Cerca per nome"` with live `aria-describedby` count ("3 risultati")
- List: `role="listbox"`, items `role="option"`
- Focus trap within sheet
- Close button: `aria-label="Chiudi"`
- Escape closes

---

## 13. Leaderboard Row

Used in the leaderboard list (users and pairs tabs).

### Anatomy — Users
```
[rank#] [avatar] Mario Rossi        12 vinte  [bar] 
```

### Anatomy — Pairs
```
[rank#] [av][av] Mario R. & Luca B.  8 vinte  [bar]
```

### Dimensions
- Row height: 64px (`h-16`)
- Rank number: `text-3xl font-heading font-bold tabular-nums text-neutral-300` — 31px
- Top-3 rank numbers: teal-500 (1st), teal-400 (2nd), teal-300 (3rd)
- Win count: `text-xl font-semibold tabular-nums` — right-aligned
- Bar: `h-1.5 rounded-full bg-teal-500/40` with fill relative to max wins

### States
- Default: `bg-transparent`
- Hover: `bg-neutral-100 dark:bg-neutral-800 rounded-lg`
- Current user row: `bg-teal-50 dark:bg-teal-900/20 font-semibold`

### Accessibility
- `role="listitem"` within `role="list"`
- `aria-label="Posizione 1. Mario Rossi. 12 vittorie."` on the row

---

## 14. Tab Bar (Leaderboard tabs)

Used for Utenti / Coppie tabs. **PrimeVue `<TabView>`** in unstyled mode.

### Dimensions
- Tab height: 48px (`h-12`)
- Tab text: `text-base font-semibold`
- Underline indicator: 2px bottom border, `border-teal-500`
- Full-width tabs: each tab takes equal share

### States
| State | Color |
|-------|-------|
| Inactive | `text-neutral-400` |
| Active | `text-teal-500 border-b-2 border-teal-500` |
| Hover | `text-teal-400` |
| Focus-visible | `ring-2 ring-teal-500 rounded` |

### Accessibility
- `role="tablist"`, each tab `role="tab"`, content `role="tabpanel"`
- Active: `aria-selected="true"` / others `aria-selected="false"`
- Keyboard: Left/Right arrows cycle, Enter/Space activates

---

## 15. Time Filter Selector

Compact filter chips for leaderboard time ranges (settimana / mese / anno / sempre).

### Anatomy
```
[ Settimana ]  [ Mese ]  [ Anno ]  [ Sempre ]
```

### Dimensions
- Chip height: 36px (`h-9`)
- Padding: `px-3`
- Border radius: `rounded-full`

### States
| State | Visual |
|-------|--------|
| Unselected | `bg-neutral-100 text-neutral-500 border border-neutral-200` |
| Selected | `bg-teal-500 text-white` |
| Hover | `bg-teal-100 text-teal-600` |
| Focus-visible | `ring-2 ring-teal-500` |

### Accessibility
- `role="radiogroup" aria-label="Filtra per periodo"`
- Each chip: `role="radio" aria-checked`

---

## 16. Profile Edit Form

Inline form for editing `displayName`. Part of the Profile screen.

### Fields
| Field | Type | Validation |
|-------|------|-----------|
| displayName | text input | required, 2–64 chars |

### States
- View mode: text display + "Modifica" ghost button
- Edit mode: input + Save/Cancel buttons visible
- Saving: Save button shows spinner (`aria-busy="true"`)
- Success: "Salvato" toast; reverts to view mode
- Error: inline error below field

### Accessibility
- Switch from view to edit: focus set to input automatically
- `aria-label="Modifica nome visualizzato"`

---

## 17. Admin Override Panel

Visible only to `is_admin === true` users in the Match Detail screen and the Admin section.

### Components
- **Override button**: danger variant, "Modifica risultato"
- **Delete button**: danger variant with confirmation dialog, "Elimina partita"
- **Override dialog**: `<Dialog>` — two score inputs + confirm/cancel
- **Admin badge**: `bg-error-100 text-error-500 rounded-full` small badge on match card if admin viewing

### States
- Override dialog: same states as Score Input component
- Delete confirmation: 2-step — click Delete → confirm dialog → enter "ELIMINA" text or press confirm
- Loading: buttons show spinner during API call
- Success: toast + match card updates

### Accessibility
- Delete dialog: `role="alertdialog"` (destructive, requires focus)
- `aria-describedby` describes the destructive consequence
- Focus trap in dialog; Escape cancels

---

## 18. Loading Skeletons

Used on initial page load. Replaces real components with animated placeholders.

### Variants
| Variant | Usage |
|---------|-------|
| `SkeletonMatchCard` | Match list loading |
| `SkeletonLeaderboardRow` | Leaderboard loading |
| `SkeletonProfileHeader` | Profile loading |
| `SkeletonText` | Generic inline text placeholder |

### Style
- `bg-neutral-200 dark:bg-neutral-700 rounded animate-pulse`
- Shimmer variant: use `bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 bg-[length:200%] animate-[shimmer_1.6s_linear_infinite]`

---

## 19. Empty State

Shown when a list or section has no data.

### Variants
| Context | Illustration | Message | CTA |
|---------|-------------|---------|-----|
| No matches | Soccer field icon | "Nessuna partita ancora. Creane una!" | "Nuova partita" (amber) |
| No results (search) | Magnifier icon | "Nessun utente trovato per «[query]»" | Clear search |
| Leaderboard empty | Trophy icon | "Nessuna partita confermata questo periodo." | "Vedi tutto il tempo" |

### Dimensions
- Container: `py-16 flex flex-col items-center gap-4`
- Illustration: 80×80px SVG
- Text: `text-center max-w-xs text-neutral-500`

---

## 20. Offline Banner

Shown at top (below header) when network is unavailable.

### Anatomy
```
┌──────────────────────────────────────────┐
│ ⚠ Sei offline. Alcune funzioni non       │
│   sono disponibili.                      │
└──────────────────────────────────────────┘
```

### Style
- `bg-warning-100 text-warning-500 border-b border-warning-500`
- Height: 40px (`h-10`)
- Text: `text-sm font-medium`
- Icon: 16px warning icon

### Accessibility
- `role="status" aria-live="polite"` — announced when banner appears/disappears

---

## 21. Page Header (App bar)

Top header bar on each screen.

### Anatomy
```
┌─────────────────────────────────────────┐
│ [← Back]   Page Title         [action]  │
└─────────────────────────────────────────┘
```

### Dimensions
- Height: 56px (`h-14`)
- Padding: `px-4`
- Title: `text-xl font-heading font-semibold` (Sora 600, 20px)
- Back button: 48×48px, `rounded-full`
- Action icon button: 48×48px, `rounded-full`

### States
- With back: left back arrow (all inner screens)
- Without back: brand icon (root screens: home, leaderboard, profile)
- Admin badge: small pill `is_admin` indicator in title area if on admin screen

### Accessibility
- `<header role="banner">`
- Back button: `aria-label="Torna indietro"`
- Action button: specific `aria-label` per screen

### Responsive
- Mobile: always visible, fixed top
- Desktop (`lg:`): replaced by sidebar nav header; this component hidden

---

## PrimeVue Component Mapping

| App component | PrimeVue base | Unstyled PT |
|---------------|---------------|-------------|
| Button | `<Button>` | `ptConfig.button` |
| Input | `<InputText>` | `ptConfig.inputtext` |
| Player Picker | `<Dialog>` + `<Listbox>` | `ptConfig.dialog`, `ptConfig.listbox` |
| Toast | `<Toast>` | `ptConfig.toast` |
| Score override dialog | `<Dialog>` | `ptConfig.dialog` |
| Tab bar | `<TabView>` | `ptConfig.tabview` |
| Bottom sheet | `<Dialog>` (position=bottom) | `ptConfig.dialog` with bottom variant |
| Dropdown | `<Select>` | `ptConfig.select` |
