---
status: draft
created_by: designer
created_at: 2026-05-18
requires_decision: false
---

# Wireframes & User Flows — Foosball Tauri

All wireframes are mobile-first (375px viewport). Responsive breakpoints noted per screen.

Legend:
```
[ Button ]   — interactive button
[ Input  ]   — text input field
[= Menu =]   — navigation or tab bar
[  img   ]   — image or illustration
( text )     — text content
< icon >     — icon
```

---

## Page / View Inventory

| # | Screen | Route | Auth | Admin-only |
|---|--------|-------|------|------------|
| 1 | Login | `/login` | Public | No |
| 2 | Home / Lista partite | `/` | Required | No |
| 3 | Crea partita — Step 1: formato | `/matches/new` | Required | No |
| 4 | Crea partita — Step 2: slot giocatori | `/matches/new/players` | Required | No |
| 5 | Dettaglio partita | `/matches/:id` | Required | No |
| 6 | Leaderboard | `/leaderboard` | Required | No |
| 7 | Profilo | `/profile` | Required | No |
| 8 | Admin | `/admin` | Required | Yes |
| 9 | 404 / Not found | `*` | Any | No |

Global overlays (not routes):
- Toast notifications (global)
- Offline banner (global)
- Player picker (bottom sheet, from match screens)
- Delete/override confirmation dialogs (from admin)

---

## 1. Login Screen

Route: `/login`

```
┌─────────────────────────────────┐  375px
│                                 │
│                                 │  40px top
│        [  logo / icon  ]        │  80px
│                                 │  32px
│   ( Foosball Aziendale )        │  h2 Sora 700 31px
│   ( Accedi per iniziare )       │  body 16px
│                                 │  64px gap
│   ┌─────────────────────────┐   │
│   │ < microsoft icon >      │   │  48px height
│   │  Accedi con Microsoft   │   │  primary button fluid
│   └─────────────────────────┘   │
│                                 │  24px
│   [ loading spinner ]           │  hidden by default
│                                 │
│   ( errore: messaggio )         │  error state text
│                                 │
│                                 │  auto bottom padding
│ ─────────────────────────────── │
│  ( © 2026 — versione 1.0 )      │  footer tiny text
└─────────────────────────────────┘
```

### States
| State | UI |
|-------|----|
| Default | Login button enabled, no spinner |
| Loading | Button disabled + spinner inside button (`aria-busy="true"`); label "Accesso in corso…" |
| Error | Red error message below button (e.g., "Accesso negato. Riprova.") |
| Redirect | Loading state persists; page transitions after JWT received |

### Layout Responsive
- Mobile: centered stack, `px-6`, logo 80px, vertically centered in viewport
- Tablet/Desktop: card container max-w-sm centered on neutral-50 bg, shadow-lg

### User Flow entry point
- User lands here if not authenticated (redirect from any protected route)
- After successful login → redirect to `/` (Home)

---

## 2. Home — Lista Partite

Route: `/`

```
┌─────────────────────────────────┐  375px
│ < Foosball >       < bell icon >│  56px header
├─────────────────────────────────┤
│  [OFFLINE BANNER — if offline ] │  40px (conditional)
├─────────────────────────────────┤
│                                 │  16px top padding
│  ( Le mie partite recenti )     │  h2 25px
│                                 │  12px
│  ┌─────────────────────────┐    │
│  │ [badge: Confermata]  5:3│    │  Match card
│  │ Mario R. & Luca B.      │    │  (confirmed)
│  │ vs Anna V. & Gio. C.    │    │
│  │ ──────────── ieri 12:30 │    │
│  └─────────────────────────┘    │
│                                 │  12px gap
│  ┌─────────────────────────┐    │
│  │ [badge: Attende conf.]  │    │  Match card
│  │ Mario R. & ?            │    │  (awaiting)
│  │ vs ? & ?                │    │
│  │ [▓▓▓▓░░░] 2 di 3        │    │
│  └─────────────────────────┘    │
│                                 │  12px gap
│  ┌─────────────────────────┐    │
│  │ [badge: Bozza]          │    │  Match card (draft)
│  │ Partita 2v2             │    │
│  │ Slot da riempire...     │    │
│  └─────────────────────────┘    │
│                                 │
│  [ Carica altre partite ]       │  ghost button centered
│                                 │  (or auto-load on scroll)
│                                 │  80px padding for bottom nav
├─────────────────────────────────┤
│ [Home]  [Trophy]  [+]  [Person] │  64px bottom nav
└─────────────────────────────────┘
```

### States
| State | UI |
|-------|----|
| Loading | 3 skeleton match cards (`SkeletonMatchCard`) |
| Empty | EmptyState component ("Nessuna partita ancora. Creane una!") |
| Error | Error toast + retry button |
| Loaded | Match card list |

### Interactions
- Tap match card → navigate to `/matches/:id`
- Tap `[+]` in bottom nav → bottom sheet "Crea partita" step 1

### Layout Responsive
- Mobile: single column, `px-4`
- Tablet (`sm:`): single column max-w-lg centered, `px-6`
- Desktop (`lg:`): sidebar + main; match grid 2-column `max-w-3xl`

---

## 3. Crea Partita — Step 1: Formato

Route: `/matches/new` — can also be triggered as bottom sheet

```
┌─────────────────────────────────┐  375px
│ < Indietro >  Nuova Partita     │  56px header
├─────────────────────────────────┤
│                                 │  24px top
│  ( Scegli il formato )          │  h2 25px
│  ( Quanti giocatori per team? ) │  body 16px
│                                 │  32px gap
│  ┌───────┐  ┌───────┐  ┌───────┐│
│  │       │  │       │  │       ││  Match format tiles
│  │  1v1  │  │  2v2  │  │  4v4  ││  96px height each
│  │ icon  │  │ icon  │  │ icon  ││
│  └───────┘  └───────┘  └───────┘│
│     selected tile: teal border  │
│                                 │  48px gap
│  ┌─────────────────────────┐    │
│  │     Continua →          │    │  48px amber accent button
│  └─────────────────────────┘    │  fluid
│                                 │
│  ( 2v2 è il formato più usato ) │  hint text neutral-400
└─────────────────────────────────┘
```

### Interactions
- Select format tile → updates selection state
- Tap "Continua" → navigate to step 2 (player slots)
- Default selected: 2v2

### Layout Responsive
- Mobile: 3 tiles in a row `flex gap-3`
- Tablet+: same 3 tiles but wider padding

---

## 4. Crea Partita — Step 2: Slot Giocatori

Route: `/matches/new/players`

```
┌─────────────────────────────────┐  375px
│ < Indietro >  Partita 2v2       │  56px header
├─────────────────────────────────┤
│                                 │  24px
│  ╔═══════════════╗              │
│  ║  SQUADRA A    ║              │  section label
│  ╠═══════════════╣              │
│  ║ ┌───────────┐ ║              │
│  ║ │[Mario R.] │ ║              │  filled slot (current user)
│  ║ └───────────┘ ║              │
│  ║ ┌ ─ ─ ─ ─ ─┐ ║              │
│  ║ │  + Aggiungi│ ║             │  empty slot (dashed)
│  ║ └ ─ ─ ─ ─ ─┘ ║              │
│  ╚═══════════════╝              │
│                                 │  16px gap
│  ╔═══════════════╗              │
│  ║  SQUADRA B    ║              │
│  ╠═══════════════╣              │
│  ║ ┌ ─ ─ ─ ─ ─┐ ║              │  empty slot x2
│  ║ │  + Aggiungi│ ║             │
│  ║ └ ─ ─ ─ ─ ─┘ ║              │
│  ║ ┌ ─ ─ ─ ─ ─┐ ║              │
│  ║ │  + Aggiungi│ ║             │
│  ║ └ ─ ─ ─ ─ ─┘ ║              │
│  ╚═══════════════╝              │
│                                 │  48px gap
│  ┌─────────────────────────┐    │
│  │  Crea Partita           │    │  48px primary button fluid
│  └─────────────────────────┘    │  disabled until >= 1 slot filled
│  ( Puoi aggiungere giocatori    │  hint text
│    anche dopo )                 │
└─────────────────────────────────┘
```

### Interactions
- Tap empty slot → opens Player Picker bottom sheet
- Player selected → slot updates with avatar + name
- Tap filled slot → remove player (confirmation inline)
- "Crea Partita" → POST /matches, then redirect to `/matches/:id`

### Layout Responsive
- Mobile: vertical stack (A above B)
- Tablet+: `grid grid-cols-2 gap-6` (A left, B right)

---

## 5. Dettaglio Partita

Route: `/matches/:id`

```
┌─────────────────────────────────┐  375px
│ < Indietro >   Partita #42      │  56px header
│                        [⋯ menu] │  (admin-only overflow)
├─────────────────────────────────┤
│                                 │  16px
│  [badge: Attende conferma]      │  status badge
│                                 │  24px
│  ┌─────────────────────────┐    │
│  │  SQUADRA A    SQUADRA B │    │  score display card
│  │                         │    │
│  │  [av][av]  5 : 3 [av][av]│   │  39px score Sora 700
│  │  Mario  Luca  Anna  Gio. │   │
│  └─────────────────────────┘    │
│                                 │  16px
│  ┌─────────────────────────┐    │  quorum panel
│  │ Conferme: 2 di 3        │    │
│  │ [████████░░░░] 67%      │    │
│  │ [M✓] [L✓] [A?]          │    │  avatar chips
│  │                         │    │
│  │ [ Conferma Risultato ]  │    │  amber button (if I'm player)
│  │ ( Hai già confermato )  │    │  OR success badge
│  └─────────────────────────┘    │
│                                 │  16px
│  ─────── Giocatori ─────────    │  divider label
│                                 │
│  Squadra A                      │  section header
│  [slot][slot]                   │  player slots (read-only here)
│  Squadra B                      │
│  [slot][slot]                   │
│                                 │  16px
│  ─────── Dettagli ──────────    │
│  ( Creata da: Mario Rossi )     │  metadata
│  ( Il: 18 mag 2026, 12:30 )     │
│                                 │  80px padding for bottom nav
├─────────────────────────────────┤
│ [Home]  [Trophy]  [+]  [Person] │  64px bottom nav
└─────────────────────────────────┘
```

### States
| State | UI |
|-------|----|
| Loading | Skeleton card + skeleton quorum panel |
| Draft | No score, player slots show "+ Aggiungi" if I am owner |
| Playing | Player slots editable by owner; no score entry until "submit result" |
| Awaiting confirmation | Quorum panel visible; confirm button if I'm a player and haven't confirmed |
| Confirmed | Quorum panel shows all confirmed; no action buttons; score locked |
| Cancelled | Gray badge; "Partita annullata" message |
| Admin view | `[⋯]` menu in header → override / delete options |

### Interactions
- Confirm button → POST `/matches/:id/confirmations`, optimistic update
- Owner-only: can edit slots until match moves beyond draft
- Admin overflow menu → "Modifica risultato" dialog / "Elimina" dialog

### Layout Responsive
- Mobile: single column
- Tablet+: two columns (score + quorum left; players + metadata right)

---

## 6. Leaderboard

Route: `/leaderboard`

```
┌─────────────────────────────────┐  375px
│ < Classifica >   < refresh >    │  56px header
├─────────────────────────────────┤
│                                 │  16px
│  [Utenti]       [Coppie]        │  tab bar (full width)
│  ─────────                      │  active underline
├─────────────────────────────────┤
│                                 │  12px
│  [ Sett. ] [ Mese ] [ Anno ] [Sempre]│  time filter chips
│                                 │  12px
│  ┌─────────────────────────┐    │
│  │ 1   [av] Mario Rossi  12│    │  leaderboard row (1st — teal rank)
│  │ ────────────────────────│    │
│  │ 2   [av] Luca Bianchi  9│    │  leaderboard row
│  │ ────────────────────────│    │
│  │ 3   [av] Anna Verdi   7 │    │  leaderboard row
│  │ ────────────────────────│    │
│  │ ·   ·   ·   ·           │    │
│  │ 12  [av] Tu (evidenz.) 2│    │  current user row — teal bg
│  └─────────────────────────┘    │
│                                 │  80px padding for bottom nav
├─────────────────────────────────┤
│ [Home]  [Trophy*] [+]  [Person] │  64px bottom nav; Trophy active
└─────────────────────────────────┘
```

### Tab: Coppie
Same layout, but rows show two avatars and "A & B" format.

### States
| State | UI |
|-------|----|
| Loading | Skeleton rows (6 placeholder rows) |
| Empty | EmptyState "Nessuna partita confermata questo periodo." |
| Loaded | Ordered rows, current user highlighted |
| Filter change | TanStack Query refetch; skeleton overlay on rows |

### Interactions
- Tap time filter chip → updates query filter param; refetch leaderboard
- Tap tab → switch between user/pair leaderboard
- Pull-to-refresh (mobile native gesture)

### Layout Responsive
- Mobile: full-width rows
- Tablet+: max-w-lg centered; rows slightly wider

---

## 7. Profilo

Route: `/profile`

```
┌─────────────────────────────────┐  375px
│ Profilo                         │  56px header
├─────────────────────────────────┤
│                                 │  24px
│         [av lg: 64px]           │  large avatar centered
│      ( Mario Rossi )            │  h2 31px Sora 700
│      ( mario@company.com )      │  body muted text
│      [is_admin badge: Admin]    │  only if is_admin=true
│                                 │  32px
│  ─────── Modifica profilo ─────  │  section header
│                                 │  16px
│  Label: Nome visualizzato       │
│  ┌─────────────────────────┐    │
│  │  Mario Rossi            │    │  InputText 48px
│  └─────────────────────────┘    │
│                                 │  16px
│  ┌─────────────────────────┐    │
│  │  Salva modifiche        │    │  primary button fluid
│  └─────────────────────────┘    │
│                                 │  32px
│  ─────── Account ────────────   │  section header
│                                 │
│  ┌─────────────────────────┐    │
│  │ < sun/moon > Tema       │    │  toggle: light/dark
│  └─────────────────────────┘    │
│                                 │  16px
│  ┌─────────────────────────┐    │
│  │  Esci dall'account      │    │  danger outlined button
│  └─────────────────────────┘    │
│                                 │  80px padding for bottom nav
├─────────────────────────────────┤
│ [Home]  [Trophy]  [+]  [Person*]│  64px bottom nav; Person active
└─────────────────────────────────┘
```

### States
| State | UI |
|-------|----|
| Loading | Skeleton header + skeleton form |
| View mode | Form fields pre-filled, editable |
| Saving | "Salva" button shows spinner |
| Success | Success toast "Profilo aggiornato" |
| Error | Inline error below field |
| Logout | Confirmation dialog → clear tokens → redirect to `/login` |

### Layout Responsive
- Mobile: single column `px-4`
- Tablet+: card container max-w-sm centered, `shadow rounded-2xl p-8`

---

## 8. Admin Panel

Route: `/admin` — visible only to `is_admin === true`

```
┌─────────────────────────────────┐  375px
│ < Admin >          [< back ]    │  56px header
├─────────────────────────────────┤
│  [badge: Admin]                 │  admin context badge
│                                 │  16px
│  ─── Partite recenti ─────────  │
│                                 │
│  ┌─────────────────────────┐    │
│  │ [badge: Confermata] 5:3 │    │  match card admin variant
│  │ Mario R. & Luca B.      │    │  + overflow menu [⋯]
│  │ vs Anna V. & Gio.       │    │
│  └─────────────────────────┘    │
│  [⋯ menu on tap]                │
│    ├ Modifica risultato         │  → opens override dialog
│    └ Elimina partita            │  → opens delete confirmation
│                                 │
│  ┌─────────────────────────┐    │  another match card
│  │ [badge: Bozza]          │    │
│  │ ...                     │    │
│  └─────────────────────────┘    │
│                                 │  80px padding for bottom nav
├─────────────────────────────────┤
│ [Home]  [Trophy]  [+]  [Person] │
│                        [Admin*] │  5th tab only for admins
└─────────────────────────────────┘
```

### Override Dialog (bottom sheet / dialog)
```
┌─────────────────────────────────┐
│ Modifica risultato — #42        │
│                                 │
│  Squadra A       Squadra B      │
│  [−][ 5 ][+]  :  [−][ 3 ][+]   │  Score Input component
│                                 │
│  [ Annulla ]   [ Salva ]        │
└─────────────────────────────────┘
```

### Delete Confirmation Dialog
```
┌─────────────────────────────────┐
│ Elimina partita #42?            │
│                                 │
│ ( Questa azione è irreversibile.│
│   La partita sarà rimossa       │
│   dalla classifica. )           │
│                                 │
│  [ Annulla ]   [ Elimina ]      │  Elimina = danger red
└─────────────────────────────────┘
```

### States
| State | UI |
|-------|----|
| Loading matches | Skeleton cards |
| Override saving | Dialog buttons show spinner |
| Override success | Dialog closes + toast "Risultato modificato" + match card updates |
| Delete confirming | Delete button spinner → success → card removed from list |
| Error | Toast with API error message |

### Layout Responsive
- Mobile: same single column
- Desktop: admin data table with columns (id, tipo, status, score, data, azioni) — `<DataTable>` PrimeVue

---

## User Flows

### Flow 1 — First-Time Login

```
App open
  └─> Not authenticated (no JWT)
        └─> Redirect to /login
              └─> User taps "Accedi con Microsoft"
                    └─> [LOADING] Azure SSO redirect / popup
                          ├─> SUCCESS → JWT received → stored securely
                          │     └─> Redirect to /  (Home)
                          └─> FAILURE → Error message on /login
                                └─> User can retry
```

### Flow 2 — Crea Partita Completa (happy path)

```
Home screen
  └─> Tap [+] in bottom nav
        └─> Open "Crea partita" — Step 1
              └─> Select format (e.g., 2v2) — default selected
                    └─> Tap "Continua"
                          └─> Step 2: Slot giocatori
                                └─> Tap slot (A1) — opens Player Picker sheet
                                      └─> Search / select user
                                            └─> Slot A1 filled; sheet closes
                                └─> Tap slot (B1) — opens Player Picker
                                      └─> Search / select user
                                            └─> Slot B1 filled
                                └─> Tap "Crea Partita"
                                      └─> [LOADING] POST /matches
                                            ├─> SUCCESS → navigate to /matches/:id
                                            └─> ERROR → toast error
```

### Flow 3 — Conferma Risultato (quorum flow)

```
Match card in Home — status: awaiting_confirmation
  └─> Tap card → /matches/:id
        └─> Match detail shows score + quorum panel
              └─> "Conferma Risultato" button (amber)
                    └─> [LOADING] POST /matches/:id/confirmations (optimistic update)
                          ├─> SUCCESS → button replaced by "Hai confermato" badge
                          │     └─> If quorum reached → match status → "confirmed"
                          │           └─> Success toast "Partita confermata!"
                          └─> ERROR (MATCH_ALREADY_CONFIRMED) → error toast
```

### Flow 4 — Leaderboard lookup

```
Bottom nav tap [Trophy]
  └─> /leaderboard (Utenti tab, default: Sempre)
        └─> List renders
              ├─> Tap [Mese] chip → refetch with filter=month
              └─> Tap [Coppie] tab → switch to pair leaderboard
```

### Flow 5 — Admin Override

```
Admin user on /admin
  └─> See match list (all statuses)
        └─> Tap [⋯] on confirmed match
              └─> Menu: "Modifica risultato"
                    └─> Override dialog opens (pre-filled with current score)
                          └─> Change score values
                                └─> Tap "Salva"
                                      └─> [LOADING] PATCH /admin/matches/:id/result
                                            ├─> SUCCESS → dialog closes → toast "Modificato"
                                            └─> ERROR → toast error (stays open for retry)
```

### Flow 6 — Token Refresh (background, transparent to user)

```
Any API call with 401 response
  └─> Interceptor catches 401
        └─> POST /auth/refresh with refreshToken
              ├─> SUCCESS → new accessToken stored → retry original request
              └─> FAILURE (refresh expired/invalid)
                    └─> Clear tokens from secure storage
                          └─> Redirect to /login (toast: "Sessione scaduta, accedi di nuovo")
```

### Flow 7 — Offline Handling

```
Device goes offline
  └─> Offline banner appears (top of page)
        └─> User tries to create/confirm match
              └─> TanStack Query: network error
                    └─> Warning toast "Sei offline. L'operazione verrà ritentata."
                          └─> Device comes back online
                                └─> TanStack Query retries → success → removes banner
```

---

## Information Hierarchy per Page

### Home
1. Status of MY active matches (needs action first — awaiting confirmation)
2. Recent confirmed matches
3. Old matches / history
4. FAB to create new match

### Match Detail
1. Score (largest visual element)
2. Quorum status + my action (if pending)
3. Team composition
4. Match metadata (date, creator)
5. Admin actions (only admins, low hierarchy)

### Leaderboard
1. Top 3 positions (visually prominent rank numbers)
2. My own position (highlighted row)
3. Rest of rankings
4. Filter controls

### Profilo
1. Identity (avatar, name, email)
2. Editable fields
3. Settings (theme toggle)
4. Logout (bottom — destructive at lowest hierarchy)

---

## Navigation Architecture

```
Bottom Nav (mobile) / Sidebar (desktop)
├── Home (/)
│   └── Match Detail (/matches/:id)
│       └── [Player Picker — sheet]
│       └── [Confirm dialog — inline]
│       └── [Admin override — sheet/dialog]
├── Leaderboard (/leaderboard)
├── [+] New Match → /matches/new
│   └── /matches/new/players
├── Profile (/profile)
└── Admin (/admin)  ← only is_admin
    └── [Override dialog]
    └── [Delete dialog]

Public routes (no auth):
└── Login (/login)
└── 404 (*)
```
