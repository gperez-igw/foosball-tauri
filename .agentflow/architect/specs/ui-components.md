---
id: spec-ui-001
type: spec
project: foosball-tauri
sprint: "01"
created_by: architect
created_at: 2026-05-18
status: approved
requires_decision: false
---

# UI Components Spec — Sprint 01

Derived from `designer/system.md`, `designer/components.md`, `designer/wireframes.md`.
Binding decisions: decision-003 (score in creation, admin tab, leaderboard 3 metrics),
decision-005 (auth flusso B, leaderboard placeholder `--`).

---

## Design Tokens (summary)

All tokens are defined in `tailwind.config.js` and as CSS custom properties in
`src/style.css`. Reference `designer/system.md` for full tables.

| Token set | Key values |
|-----------|-----------|
| Primary | teal-500 `#179e8a` (light), teal-400 `#27bfaa` (dark) |
| Accent | amber-500 `#d4880a` (light), amber-400 `#f5a623` (dark) |
| Surface | neutral-100 (light), neutral-800 (dark) |
| Page bg | neutral-50 (light), neutral-900 (dark) |
| Text primary | neutral-700 (light), neutral-100 (dark) |
| Text secondary | neutral-400 (light), neutral-400 (dark) |
| Success | success-500 `#2da44e` |
| Error | error-500 `#d73a2a` |
| Warning | warning-500 `#e0a000` |
| Font heading | Sora 700/600 |
| Font body | Nunito Sans 400/500/600 |
| Min tap target | 48 × 48 px |
| Border radius (cards) | `rounded-xl` (12 px) |
| Border radius (buttons) | `rounded-lg` (8 px) |
| Transition default | 150 ms ease-out |
| Animation entry | translateY(12px) opacity(0) → translateY(0) opacity(1) 280ms |

---

## Layouts

### AppLayout.vue

**File**: `src/layouts/AppLayout.vue`
**Route**: wraps all authenticated routes (`/`, `/matches/*`, `/leaderboard`, `/profile`, `/admin`)
**Consumed state**: `useNetworkStore()` (offline flag), `useAuthStore()` (isAdmin for nav)

**Structure**:
```
<div class="flex flex-col min-h-screen bg-[var(--color-bg)]">
  <OfflineBanner v-if="isOffline" />
  <main class="flex-1 overflow-y-auto pb-16 lg:pb-0 lg:pl-60">
    <router-view />
  </main>
  <BottomNav class="lg:hidden" />
  <!-- Desktop sidebar rendered via AdminLayout or standard sidebar -->
  <Toast />  <!-- PrimeVue global Toast portal -->
</div>
```

**Behavior**:
- On mobile: `BottomNav` fixed at bottom (64px + safe-area-inset-bottom)
- On desktop (`lg:`): sidebar navigation replaces bottom nav; main content has `pl-60`
- `<Toast>` portal rendered once here; composables use `useToast()` from PrimeVue
- `OfflineBanner` slides in from top when `isOffline` is true

---

### AuthLayout.vue

**File**: `src/layouts/AuthLayout.vue`
**Route**: `/login`

**Structure**: full-screen centered flex column; login card `max-w-sm mx-auto`
on tablet/desktop gets `shadow-lg rounded-2xl p-8 bg-white dark:bg-neutral-800`.

---

### AdminLayout.vue

**File**: `src/layouts/AdminLayout.vue`
**Route**: `/admin`
Extends `AppLayout` with an admin context badge in the page header area.

---

## Views

### 1. LoginView.vue

**File**: `src/views/LoginView.vue`
**Route**: `/login` (public, `meta: { public: true }`)
**Layout**: `AuthLayout`

**Props**: none (root view)
**Composable**: `useAuth()` — `login()` method, `isLoggingIn: boolean` (ref), `loginError: string | null` (ref)

**Template structure**:
```
AuthLayout
  └─ div.flex.flex-col.items-center.gap-8.px-6
       ├─ img[logo/svg, 80×80]
       ├─ h1.font-heading.text-3xl  "Foosball Aziendale"
       ├─ p.text-base               "Accedi per iniziare"
       ├─ Button(primary, fluid, :loading="isLoggingIn",
                 @click="login()")  "Accedi con Microsoft"
       ├─ p.text-error-500[v-if="loginError"]  {{ loginError }}
       └─ footer.text-[10px].text-neutral-400  "© 2026"
```

**States**:

| State | Behavior |
|-------|----------|
| default | Button enabled, no spinner |
| loading | Button `loading=true`, label "Accesso in corso…", `aria-busy="true"` |
| error | Error message below button; `role="alert"` |
| redirect | Loading state until deep link resolves and router navigates to `/` |

**useAuth().login() flow (Flusso B)**:
1. Set `isLoggingIn = true`
2. Generate PKCE pair: `codeVerifier` (random 43–128 char), `codeChallenge` (SHA-256 base64url)
3. Store `codeVerifier` in memory (not persisted — valid only for this login session)
4. Open `${VITE_API_BASE_URL}/auth/login?code_challenge=${cc}&code_challenge_method=S256` via `tauri-plugin-opener`
5. Listen for `'auth-callback'` Tauri event (emitted by `lib.rs` when deep link fires)
6. Extract `code` (and `state`) from callback URL query params
7. POST to `/connect/exchange` with `{ code, codeVerifier }` → receive `TokenPair`
8. Store tokens via `tauri-plugin-store`
9. Hydrate auth Pinia store (call `GET /auth/me`)
10. `router.push('/')`
11. On any error: set `loginError` to user-friendly string; `isLoggingIn = false`

**Accessibility**:
- Logo `alt="Foosball Aziendale"`
- Error uses `role="alert" aria-live="assertive"`

---

### 2. HomeView.vue

**File**: `src/views/HomeView.vue`
**Route**: `/` (requiresAuth)
**Layout**: `AppLayout`

**Composable**: `useMatches()` — `{ data: matches, isLoading, isError, fetchNextPage, hasNextPage }`

**Template structure**:
```
div.px-4.pt-4
  PageHeader(title="Foosball", :showBack="false")
  div.space-y-3
    template[v-if="isLoading"]
      SkeletonMatchCard × 3
    template[v-else-if="isError"]
      EmptyState(context="error", @retry="refetch()")
    template[v-else-if="!matches?.pages[0]?.data.length"]
      EmptyState(context="no-matches")
    template[v-else]
      MatchCard[v-for="match in flatMatches"] :match="match"
                @click="router.push('/matches/'+match.id)"
      Button(ghost, :loading="isFetchingNextPage",
             v-if="hasNextPage", @click="fetchNextPage()")
             "Carica altre partite"
```

**Computed**: `flatMatches` = flat array from `matches.pages[].data` (cursor pagination)

**States**:

| State | Component |
|-------|-----------|
| loading | 3 × `SkeletonMatchCard` |
| empty | `EmptyState` context `no-matches` |
| error | `EmptyState` context `error` + retry callback |
| loaded | List of `MatchCard` |
| fetching more | "Carica altre" button shows spinner |

**Interactions**:
- Tap MatchCard → `router.push('/matches/:id')`
- Tap [+] in BottomNav → `router.push('/matches/new')` (BottomNav owns this)

---

### 3. MatchNewView.vue

**File**: `src/views/MatchNewView.vue`
**Route**: `/matches/new` (requiresAuth)
**Layout**: `AppLayout`

**Local state**: `selectedFormat: Ref<MatchType>` = `'2v2'` (default)
**Composable**: none at this step (no API call yet)

**Template**:
```
div.px-4.pt-4
  PageHeader(title="Nuova Partita", :showBack="true")
  h2.text-2xl  "Scegli il formato"
  p.text-base  "Quanti giocatori per squadra?"
  MatchFormatSelector(v-model="selectedFormat")
  p.text-sm.text-neutral-400  "2v2 è il formato più usato"
  Button(accent, fluid, @click="goToPlayers")  "Continua →"
```

**goToPlayers**: calls `router.push({ path: '/matches/new/players', query: { format: selectedFormat } })`

---

### 4. MatchPlayersView.vue

**File**: `src/views/MatchPlayersView.vue`
**Route**: `/matches/new/players` (requiresAuth)
**Layout**: `AppLayout`
**Query param**: `format: MatchType` (from route.query; validated; default `'2v2'`)

**Composable**: `useMatchMutations()` — `createMatch()`, `addPlayers()`
**Local state**:
```ts
slots: Ref<{ team: 'A'|'B'; slot: number; user: UserProfile | null }[]>
// initialized from format: 2v2 → 4 slots (A1,A2,B1,B2), 1v1 → 2, 4v4 → 8
score: { A: Ref<number | null>, B: Ref<number | null> }
showPickerFor: Ref<{ team: 'A'|'B'; slot: number } | null>
isCreating: Ref<boolean>
```

**Template**:
```
div.px-4.pt-4
  PageHeader(:title="`Partita ${format}`", :showBack="true")
  div.space-y-4
    [section: SQUADRA A]
      PlayerSlot[v-for A slots] :slot="s" @click="openPicker(s)"
    [section: SQUADRA B]
      PlayerSlot[v-for B slots] :slot="s" @click="openPicker(s)"
    [section: Risultato (decision-003)]
      ScoreInput(
        v-model:scoreA="score.A"
        v-model:scoreB="score.B"
        :teamALabel="'Squadra A'"
        :teamBLabel="'Squadra B'"
        :optional="true"
      )
  p.text-sm.text-neutral-400  "Puoi aggiungere giocatori anche dopo"
  Button(primary, fluid, :disabled="!hasAtLeastOneSlot", :loading="isCreating",
         @click="handleCreate")  "Crea Partita"
  PlayerPicker(:visible="!!showPickerFor", @select="onPlayerSelect",
               @close="showPickerFor = null")
```

**handleCreate()**:
1. `isCreating = true`
2. POST `/matches` with `{ matchType: format }` → get `matchId`
3. If any slots filled: POST `/matches/:id/players` with filled slots
4. If score provided: POST `/matches/:id/result` with `{ scoreA, scoreB }`
5. On success: `router.push('/matches/' + matchId)`
6. On error: show error toast; `isCreating = false`

**hasAtLeastOneSlot**: `slots.some(s => s.user !== null)`

**ScoreInput in creation**: `optional` prop = true means score can remain null and "Crea Partita" still works.

**States**:

| State | Behavior |
|-------|----------|
| Slots all empty | "Crea Partita" disabled |
| At least 1 slot | "Crea Partita" enabled |
| Creating | Button loading spinner, slots disabled |
| Error | Toast with API error message |

---

### 5. MatchDetailView.vue

**File**: `src/views/MatchDetailView.vue`
**Route**: `/matches/:id` (requiresAuth)
**Layout**: `AppLayout`
**Route param**: `id: string` (matchId)

**Composables**:
- `useMatches(matchId)` — `{ match: MatchDetail, isLoading, isError, refetch }`
- `useConfirmations(matchId)` — `{ confirmationStatus, isLoading: confLoading }`
- `useMatchMutations()` — `{ confirmMatch, updateMatch, addPlayers, isConfirming }`
- `useAuthStore()` — `{ user, isAdmin }`
- `useAdmin()` — (only mounted if `isAdmin`)

**Local state**:
```ts
showOverrideDialog: Ref<boolean> = false
showDeleteDialog: Ref<boolean> = false
showPickerFor: Ref<{ team: 'A'|'B'; slot: number } | null> = null
```

**Template structure**:
```
div.px-4.pt-4[v-if="!isLoading && !isError"]
  PageHeader(:title="`Partita #${id}`", :showBack="true")
         ← admin overflow menu button in #action slot (v-if="isAdmin")
  StatusBadge(:status="match.status")
  [Score card: if match.scoreA != null]
    div.flex.items-center.justify-center.gap-4
      span.font-heading.text-4xl.tabular-nums  {{ match.scoreA }}
      span.text-neutral-300  ":"
      span.font-heading.text-4xl.tabular-nums  {{ match.scoreB }}
      [team avatar rows]
  QuorumPanel[v-if="match.status === 'awaiting_confirmation'"]
    :status="confirmationStatus"
    :currentUserId="user.id"
    :matchPlayers="match.players"
    @confirm="handleConfirm"
  [Player slots section — read-only, or editable if creator && draft/playing]
    PlayerSlot[v-for all slots]
      :slot="s"
      :readonly="!isOwner || match.status === 'awaiting_confirmation' || match.status === 'confirmed'"
      @click="isOwner && openPicker(s)"
  [ScoreInput section — if isOwner && status is draft/playing]
    ScoreInput(v-model:scoreA / v-model:scoreB, :optional="true")
    Button(primary, @click="handleSubmitResult")  "Invia risultato"
  [Metadata section]
    p  "Creata da: ..."  "Il: ..."
[SkeletonMatchCard v-else-if="isLoading"]
[EmptyState v-else context="error"]
[AdminOverrideDialog(v-model:visible="showOverrideDialog" :match="match" v-if="isAdmin")]
[AdminDeleteDialog(v-model:visible="showDeleteDialog" :matchId="match.id" v-if="isAdmin")]
[PlayerPicker(:visible="!!showPickerFor" @select="onPlayerSelect" @close="showPickerFor=null")]
```

**handleConfirm()**:
1. Optimistic: mark current user as confirmed in local quorum state
2. POST `/matches/:id/confirmations`
3. On success: invalidate `['match', id]` and `['confirmations', id]` query keys
4. On error (NOT_A_PLAYER, MATCH_ALREADY_CONFIRMED): revert optimistic update + toast

**isOwner**: `match.createdBy === user?.id`

**Admin overflow menu items** (shown when `isAdmin`):
- "Modifica risultato" → `showOverrideDialog = true`
- "Elimina partita" → `showDeleteDialog = true`

**States**:

| State | UI |
|-------|----|
| loading | `SkeletonMatchCard` + skeleton quorum panel |
| draft | Score card hidden; player slots editable by owner |
| playing | Score input visible for owner; no quorum panel |
| awaiting_confirmation | Score shown; quorum panel; confirm button if user is player |
| confirmed | Score shown; quorum panel full; no action buttons |
| cancelled | Grey badge; "Partita annullata" message |
| admin | All above + admin overflow menu |

---

### 6. LeaderboardView.vue

**File**: `src/views/LeaderboardView.vue`
**Route**: `/leaderboard` (requiresAuth)
**Layout**: `AppLayout`

**Composable**: `useLeaderboard()` — `{ usersData, pairsData, isLoadingUsers, isLoadingPairs, activeTab, activeFilter, setFilter, setTab }`
**Auth**: `useAuthStore()` — `{ user }` (to highlight current user row)

**Local state**:
```ts
activeTab: Ref<'users'|'pairs'> = 'users'
activeFilter: Ref<TimeFilter> = 'total'
```

**Template**:
```
div.px-4.pt-4
  PageHeader(title="Classifica", :showBack="false",
             actionIcon="refresh", @action="refetch()")
  TabView(v-model:activeIndex="tabIndex")  <!-- PrimeVue TabView unstyled -->
    TabPanel(header="Utenti")
      TimeFilterChips(v-model="activeFilter")
      [Loading: 6 × SkeletonLeaderboardRow]
      [Empty: EmptyState context="leaderboard-empty"]
      [Loaded:]
        div[role="list"]
          LeaderboardRow[v-for="entry in usersData" :key="entry.userId"]
            :rank="entry.rank"
            :displayName="entry.displayName"
            :userId="entry.userId"
            :wins="entry.wins"
            :gamesPlayed="null"   <!-- decision-005: placeholder -->
            :winRate="null"        <!-- decision-005: placeholder -->
            :isCurrentUser="entry.userId === user?.id"
            :maxWins="usersData[0]?.wins ?? 1"
    TabPanel(header="Coppie")
      TimeFilterChips(v-model="activeFilter")
      [same loading/empty/loaded pattern for pairs]
      LeaderboardRow[v-for="entry in pairsData" :key="`${entry.userA.userId}-${entry.userB.userId}`"]
        :rank="entry.rank"
        :displayName="`${entry.userA.displayName} & ${entry.userB.displayName}`"
        :avatarUserIds="[entry.userA.userId, entry.userB.userId]"
        :wins="entry.wins"
        :gamesPlayed="null"
        :winRate="null"
        :isCurrentUser="entry.userA.userId === user?.id || entry.userB.userId === user?.id"
        :maxWins="pairsData[0]?.wins ?? 1"
```

**States**:

| State | UI |
|-------|----|
| loading | 6 × `SkeletonLeaderboardRow` |
| empty | `EmptyState` context `leaderboard-empty` with CTA "Vedi tutto il tempo" |
| loaded | Ordered `LeaderboardRow` list |
| filter change | Skeleton overlay on rows while TanStack Query refetches |

**Pull-to-refresh**: `@touchstart`/`@touchmove` gesture on main scrollable container → call `refetch()`

---

### 7. ProfileView.vue

**File**: `src/views/ProfileView.vue`
**Route**: `/profile` (requiresAuth)
**Layout**: `AppLayout`

**Composables**:
- `useProfile()` — `{ profile, isLoading, updateProfile, isUpdating }`
- `useAuthStore()` — `{ user, isAdmin, logout }`
- `useThemeStore()` — `{ mode, setMode }`

**Local state**:
```ts
displayNameInput: Ref<string> = ''  // initialized from profile.displayName on load
isDirty: Ref<boolean>
showLogoutDialog: Ref<boolean> = false
```

**Template**:
```
div.px-4.pt-4
  PageHeader(title="Profilo", :showBack="false")
  [Loading: SkeletonProfileHeader]
  [Loaded:]
    div.flex.flex-col.items-center.gap-2
      Avatar(:userId="profile.id" size="lg" :displayName="profile.displayName")
      h2.font-heading.text-3xl  {{ profile.displayName }}
      p.text-neutral-400       {{ profile.email }}
      StatusBadge(v-if="isAdmin" label="Admin" variant="primary")
    section
      h3  "Modifica profilo"
      InputText(v-model="displayNameInput" label="Nome visualizzato"
                :maxlength="255")
      Button(primary, fluid, :loading="isUpdating",
             :disabled="!isDirty", @click="handleSave")  "Salva modifiche"
    section
      h3  "Account"
      [Theme toggle row]
        span  "Tema"
        [icon: sun/moon based on mode]
        ToggleButton(v-model="isDark" @change="cycleTheme")
      Button(outlined, severity="danger", fluid,
             @click="showLogoutDialog = true")  "Esci dall'account"
  [Logout confirmation dialog — PrimeVue Dialog]
    "Sei sicuro di voler uscire?"
    Button(text)  "Annulla"
    Button(danger) "Esci"  @click="handleLogout"
```

**handleSave()**:
1. Validate `displayNameInput`: trimmed length 2–64 chars
2. PATCH `/users/me` with `{ displayName: displayNameInput.trim() }`
3. On success: success toast "Profilo aggiornato"; invalidate `['profile']` key
4. On error: inline error below input

**handleLogout()**:
1. POST `/auth/logout` with stored refreshToken
2. Clear tokens from `tauri-plugin-store`
3. Reset auth store
4. `router.push('/login')`

**cycleTheme()**: cycles `'system' → 'light' → 'dark' → 'system'`; stores in `tauri-plugin-store` key `'theme'`

**States**:

| State | UI |
|-------|----|
| loading | `SkeletonProfileHeader` + skeleton form fields |
| view | Form pre-filled, dirty detection active |
| saving | Button spinner, `aria-busy="true"` |
| success | Toast "Profilo aggiornato" |
| error | Inline error below `displayName` field |
| logout confirmation | Dialog; "Esci" button danger |

---

### 8. AdminView.vue

**File**: `src/views/AdminView.vue`
**Route**: `/admin` (requiresAuth + requiresAdmin)
**Layout**: `AppLayout`
**Guard**: `meta: { requiresAdmin: true }` — non-admin users redirect to `/`

**Composables**:
- `useAdmin()` — `{ matches, isLoading, overrideResult, deleteMatch, isOverriding, isDeleting }`
- (Reuses `GET /matches` without filter for admin; staleTime 0)

**Local state**:
```ts
selectedMatch: Ref<MatchDetail | null>
showOverrideDialog: Ref<boolean> = false
showDeleteDialog: Ref<boolean> = false
```

**Template**:
```
div.px-4.pt-4
  PageHeader(title="Admin", :showBack="false")
  StatusBadge(label="Admin" variant="primary")
  section
    h3  "Partite recenti"
    [Loading: 3 × SkeletonMatchCard]
    [Loaded:]
      MatchCard[v-for="match" :variant="'admin'"]
        @overflow="openAdminMenu(match)"  <!-- overflow ⋯ menu -->
  AdminOverrideDialog(v-model:visible="showOverrideDialog"
                      :match="selectedMatch"
                      @save="handleOverride")
  AdminDeleteDialog(v-model:visible="showDeleteDialog"
                    :matchId="selectedMatch?.id"
                    @confirm="handleDelete")
```

**Mobile**: MatchCard admin variant shows `[⋯]` overflow menu tap → bottom sheet with "Modifica risultato" / "Elimina partita"
**Desktop**: admin data table (`<DataTable>` PrimeVue) with columns: ID, Tipo, Stato, Score, Data, Azioni

**States** follow `AdminOverrideDialog` and `AdminDeleteDialog` component states (see below).

---

### 9. NotFoundView.vue

**File**: `src/views/NotFoundView.vue`
**Route**: `/:pathMatch(.*)*`
**Layout**: `AppLayout` (or plain if unauthenticated)

Simple centered `EmptyState` with title "404 — Pagina non trovata" and a "Torna alla home" button.

---

## Components

### MatchCard.vue

**File**: `src/components/MatchCard.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  match: MatchSummary
  variant?: 'default' | 'compact' | 'admin'  // default: 'default'
}
```

**Emits**:
```ts
emit('click')          // tap anywhere on card
emit('overflow')       // tap ⋯ admin menu (admin variant only)
```

**Template anatomy** (from components.md §3):
- Status badge (top-left)
- Score `text-4xl font-heading tabular-nums` (top-right; hidden if scoreA/scoreB null)
- Animated live dot (`bg-amber-500 animate-pulse w-2 h-2 rounded-full`) when status = `playing`
- Team A avatar row + Team B avatar row (Avatar sm)
- Quorum progress bar (if `status === 'awaiting_confirmation'`)
- Timestamp bottom-right
- Admin overflow `[⋯]` button (top-right, `admin` variant only)

**States**:

| State | Class |
|-------|-------|
| default | `bg-neutral-100 dark:bg-neutral-800 shadow-sm rounded-xl` |
| hover | `bg-white dark:bg-neutral-700 shadow cursor-pointer` |
| focus | `ring-2 ring-teal-500 ring-offset-2` |
| selected | `border-2 border-teal-500 bg-teal-50 dark:bg-teal-900/20` |
| loading | (use SkeletonMatchCard instead) |

**Accessibility**:
- `role="article"`
- Status badge: `aria-label="Stato: ${localizedStatus}"`
- Score: `aria-label="Risultato: ${match.scoreA} a ${match.scoreB}"` (hidden when null)
- If entire card is tappable: `role="button" tabindex="0"` + keydown Enter/Space emit click

---

### PlayerSlot.vue

**File**: `src/components/PlayerSlot.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  team: 'A' | 'B'
  slot: number          // 1-based
  user: UserProfile | null
  readonly?: boolean    // false by default
  currentUserId?: number
}
```

**Emits**: `emit('click')` — only if `!readonly`

**Variants**:
- Empty: dashed border `border-2 border-dashed border-neutral-200`, `+` icon
- Filled: `bg-neutral-100 dark:bg-neutral-800 border border-neutral-200`, `Avatar md`
- Current user: `bg-teal-50 border-2 border-teal-500` (when `user.id === currentUserId`)

**Accessibility**:
- Empty: `role="button" aria-label="Slot vuoto. Premi per aggiungere un giocatore."`
- Filled: `role="button" aria-label="${user.displayName} — Squadra ${team}, Slot ${slot}"`
- Readonly filled: remove `role="button"`, use `role="img"` analog

---

### Avatar.vue

**File**: `src/components/Avatar.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  userId: number
  displayName: string
  size?: 'xs' | 'sm' | 'md' | 'lg'   // default 'sm'
  confirmed?: boolean   // quorum confirmed ring
  pending?: boolean     // quorum pending ring
}
```

Color derivation: `hsl((userId * 47) % 360, 65%, 55%)` — deterministic, readable.
Initials: first letter of first word + first letter of second word (if exists), uppercase.

**Sizes** (from components.md §5):
- xs: 24 px, `text-[10px]`
- sm: 32 px, `text-xs`
- md: 48 px, `text-base`
- lg: 64 px, `text-xl`

---

### BottomNav.vue

**File**: `src/components/BottomNav.vue`
**Owner**: frontend-ui
**Consumed state**: `useAuthStore()` — `{ isAdmin }`, `useRoute()` — current route

**Props**: none

**Nav items**:
```ts
const navItems = computed(() => [
  { label: 'Home',       icon: 'home',   to: '/' },
  { label: 'Classifica', icon: 'trophy', to: '/leaderboard' },
  // center FAB — amber pill, routes to /matches/new
  { label: 'Profilo',    icon: 'person', to: '/profile' },
  ...(isAdmin ? [{ label: 'Admin', icon: 'shield', to: '/admin' }] : [])
])
```

**FAB "Nuova partita"** (center item):
- `bg-amber-500 text-white rounded-full w-12 h-12 shadow` with `+` icon 24 px
- Hover: `bg-amber-600 shadow-lg`; Active: `scale-95`
- Routes to `/matches/new`

**Layout**:
- `fixed bottom-0 left-0 right-0 z-50 h-16`
- `padding-bottom: env(safe-area-inset-bottom)`
- `bg-[var(--color-surface-raised)] border-t border-[var(--color-border)]`
- Hidden on desktop: `lg:hidden`

**Active state**: route path matches `to` (exact for `/`, prefix for others)

**Accessibility**:
- `<nav role="navigation" aria-label="Navigazione principale">`
- Active tab: `aria-current="page"`
- Each tab: `<a>` or `<button>` with text label

---

### PageHeader.vue

**File**: `src/components/PageHeader.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  title: string
  showBack?: boolean          // default false
  actionIcon?: string | null  // icon name for right-side action button
  actionLabel?: string        // aria-label for action button
}
```

**Slots**: `#action` (optional custom right-side content — used by admin overflow)

**Emits**: `emit('action')` — fired when action icon button pressed

**Layout**:
- `<header role="banner" class="flex items-center h-14 px-4 gap-3">`
- Left: back button (if `showBack`) 48 × 48 px rounded-full
- Center: `<h1 class="font-heading text-xl font-semibold flex-1">{{ title }}</h1>`
- Right: action button (if `actionIcon` or `#action` slot)

---

### QuorumPanel.vue

**File**: `src/components/QuorumPanel.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  status: ConfirmationStatus
  currentUserId: number
  matchPlayers: MatchPlayer[]
}
```

**Emits**: `emit('confirm')` — user tapped confirm button

**Derived**:
```ts
confirmedUserIds = status.confirmations.map(c => c.userId)
hasCurrentUserConfirmed = confirmedUserIds.includes(currentUserId)
currentUserIsPlayer = matchPlayers.some(p => p.userId === currentUserId)
progressPct = (status.confirmedCount / status.quorumRequired) * 100
```

**Template** (from components.md §11):
```
div.p-5.rounded-xl.bg-neutral-100.dark:bg-neutral-800
  p  "Conferme: {{ confirmedCount }} di {{ quorumRequired }} richieste"
  div[role="progressbar" aria-valuenow="confirmedCount" aria-valuemax="quorumRequired"]
    div.bg-teal-500[style="width: progressPct%"]  ← transition-all duration-500
  [Avatar row xs]
    Avatar[v-for player] :confirmed="isConfirmed" :pending="!isConfirmed"
  Button[v-if="currentUserIsPlayer && !hasCurrentUserConfirmed"]
    accent fluid @click="emit('confirm')"  "Conferma Risultato"
  StatusBadge[v-else-if="hasCurrentUserConfirmed"]
    success  "Hai confermato"
  StatusBadge[v-if="status.quorumReached"]
    success  "Quorum raggiunto"
```

**States** (from components.md §11):
- Not confirmed by me: amber button visible
- Already confirmed: button replaced by success badge
- Quorum reached: progress bar fills teal + "Quorum raggiunto" badge

---

### ScoreInput.vue

**File**: `src/components/ScoreInput.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  scoreA: number | null
  scoreB: number | null
  teamALabel?: string  // default 'Squadra A'
  teamBLabel?: string  // default 'Squadra B'
  optional?: boolean   // if true, null is valid (no error shown when empty)
  disabled?: boolean   // match already confirmed
}
```

**Emits**:
```ts
emit('update:scoreA', value: number | null)
emit('update:scoreB', value: number | null)
```

**Validation** (from components.md §10):
- Range: 0 – 20 (client-side UX cap)
- `inputmode="numeric"`
- Error shown inline only if `!optional` and score is null/out-of-range

**Layout** (from components.md §10):
- Two input boxes 64 × 64 px with `−` and `+` flanking buttons (48 × 48 px)
- Separator `:` between the two boxes
- `text-4xl font-heading font-bold tabular-nums` (Sora 700)

**Accessibility**:
- `aria-label="Punteggio Squadra A"` / `aria-label="Punteggio Squadra B"` on inputs
- `inputmode="numeric"` for native numeric keyboard
- −/+ buttons: `aria-label="Riduci punteggio"` / `"Aumenta punteggio"`

---

### MatchFormatSelector.vue

**File**: `src/components/MatchFormatSelector.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  modelValue: MatchType  // v-model binding
}
```

**Emits**: `emit('update:modelValue', value: MatchType)`

**Formats**: `['1v1', '2v2', '4v4']`

**Tile layout** (from components.md §9):
- `role="radiogroup"` on container
- Each tile: `role="radio" :aria-checked="modelValue === format"`
- Keyboard: arrow keys cycle, Enter/Space activates
- Selected: `bg-teal-100 border-2 border-teal-500 text-teal-700`

---

### PlayerPicker.vue

**File**: `src/components/PlayerPicker.vue`
**Owner**: frontend-ui
**PrimeVue base**: `<Dialog position="bottom">` (bottom sheet)

**Props**:
```ts
interface Props {
  visible: boolean
  excludeUserIds?: number[]  // already-assigned players
}
```

**Emits**:
```ts
emit('update:visible', value: boolean)
emit('select', user: UserProfile)
emit('close')
```

**Internal state**:
```ts
query: Ref<string> = ''
```

**Composable**: `useUsers({ query })` — debounced 300ms, staleTime 10s

**Template** (from components.md §12):
```
Dialog(:visible="visible" position="bottom" :dismissableMask="true"
       pt:mask="bg-black/50 backdrop-blur-sm"
       pt:root="rounded-xl shadow-lg max-h-[70vh] flex flex-col")
  [Handle bar: 4×32px centered, rounded-full bg-neutral-300]
  InputText(v-model="query" placeholder="Cerca giocatore..." aria-label="Cerca per nome")
  Listbox(role="listbox" :options="filteredUsers")
    [SkeletonLeaderboardRow × 4 while isLoading]
    [EmptyState(context="no-results" :query="query") when empty]
    [ListItem v-for user :key="user.id"
       class="h-16 px-4 flex items-center gap-3 cursor-pointer"
       @click="onSelect(user)"]
       Avatar(:userId="user.id" size="sm")
       span {{ user.displayName }}
```

**filteredUsers**: `usersData?.filter(u => !excludeUserIds?.includes(u.id))`

---

### LeaderboardRow.vue

**File**: `src/components/LeaderboardRow.vue`
**Owner**: frontend-ui

**Props** (decision-005 — nullable props for placeholder):
```ts
interface Props {
  rank: number
  displayName: string
  userId?: number           // single user
  avatarUserIds?: number[]  // pairs: [userAId, userBId]
  wins: number
  gamesPlayed?: number | null   // nullable — shows '--' when null (decision-005)
  winRate?: number | null        // nullable — shows '--' when null (decision-005)
  isCurrentUser?: boolean
  maxWins: number              // for proportional bar width
}
```

**Template** (from components.md §13):
```
div[role="listitem" :aria-label="`Posizione ${rank}. ${displayName}. ${wins} vittorie.`"]
  [rank number: Sora 700 text-3xl tabular-nums]
    class: teal-500 if rank=1, teal-400 if rank=2, teal-300 if rank=3, else neutral-300
  Avatar(v-if="userId") / dual Avatar (v-if="avatarUserIds")
  span {{ displayName }}
  div.flex.flex-col.items-end.gap-0.5   ← decision-003: 3 metrics per row
    span.font-semibold.text-xl.tabular-nums  {{ wins }} vinte
    span.text-xs.text-neutral-400
      v-if="gamesPlayed !== null && gamesPlayed !== undefined"  {{ gamesPlayed }} partite
      v-else  --  (with Tooltip "Dato non disponibile")
    span.text-xs.text-neutral-400
      v-if="winRate !== null && winRate !== undefined"  {{ (winRate * 100).toFixed(0) }}%
      v-else  --  (with Tooltip "Dato non disponibile")
  div.h-1.5.rounded-full.bg-teal-500/40
    div.h-full.bg-teal-500.rounded-full[:style="`width: ${(wins/maxWins)*100}%`"]
```

**Tooltip for `--`**: PrimeVue `<Tooltip>` via `v-tooltip="'Dato non disponibile'"` directive.

**Row variants**:
- Default: `bg-transparent`
- Hover: `bg-neutral-100 dark:bg-neutral-800 rounded-lg`
- Current user: `bg-teal-50 dark:bg-teal-900/20 font-semibold`

---

### TimeFilterChips.vue

**File**: `src/components/TimeFilterChips.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  modelValue: TimeFilter   // 'week' | 'month' | 'year' | 'total'
}
```

**Emits**: `emit('update:modelValue', value: TimeFilter)`

**Chips** (from components.md §15):
```ts
const chips = [
  { value: 'week',  label: 'Settimana' },
  { value: 'month', label: 'Mese' },
  { value: 'year',  label: 'Anno' },
  { value: 'total', label: 'Sempre' },
]
```

`role="radiogroup" aria-label="Filtra per periodo"` on container.
Each chip: `role="radio" :aria-checked="modelValue === chip.value"`.
Selected: `bg-teal-500 text-white`; unselected: `bg-neutral-100 text-neutral-500 border border-neutral-200`.

---

### StatusBadge.vue

**File**: `src/components/StatusBadge.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  status?: MatchStatus   // auto-derives label + variant
  label?: string         // manual label (overrides status)
  variant?: 'success' | 'warning' | 'error' | 'neutral' | 'primary'
}
```

**Status → variant mapping** (from components.md §8):
```ts
const map: Record<MatchStatus, { variant: string; label: string }> = {
  draft:                  { variant: 'neutral',  label: 'Bozza' },
  playing:                { variant: 'primary',  label: 'In corso' },
  awaiting_confirmation:  { variant: 'warning',  label: 'Attende conferma' },
  confirmed:              { variant: 'success',  label: 'Confermata' },
  cancelled:              { variant: 'error',    label: 'Annullata' },
}
```

Animated dot for `playing` status: `bg-amber-500 animate-pulse w-2 h-2 rounded-full`.

---

### AdminOverrideDialog.vue

**File**: `src/components/AdminOverrideDialog.vue`
**Owner**: frontend-ui
**PrimeVue base**: `<Dialog>`

**Props**:
```ts
interface Props {
  visible: boolean
  match: MatchDetail | null
}
```

**Emits**:
```ts
emit('update:visible', value: boolean)
emit('save', payload: { matchId: number; scoreA: number; scoreB: number; reason?: string })
```

**Internal state**: `scoreA`, `scoreB`, `reason` — initialized from `match` on open

**Template** (from wireframes §8):
- Dialog title: `Modifica risultato — #${match.id}`
- `ScoreInput` pre-filled with current scores
- Optional reason `<InputText>` (max 1000 chars)
- Footer: `Button(ghost)` "Annulla" + `Button(primary :loading="isSaving")` "Salva"

**Validation**: same as ScoreInput (0–20 client cap; both required)

---

### AdminDeleteDialog.vue

**File**: `src/components/AdminDeleteDialog.vue`
**Owner**: frontend-ui
**PrimeVue base**: `<Dialog role="alertdialog">`

**Props**:
```ts
interface Props {
  visible: boolean
  matchId: number | null
}
```

**Emits**:
```ts
emit('update:visible', value: boolean)
emit('confirm', matchId: number)
```

**Template** (from wireframes §8):
- Title: `Elimina partita #${matchId}?`
- Body: "Questa azione è irreversibile. La partita sarà rimossa dalla classifica."
- Footer: `Button(ghost)` "Annulla" + `Button(danger :loading="isDeleting")` "Elimina"

**Accessibility**: `role="alertdialog"`, `aria-describedby` on destructive consequence text.
Focus trap; Escape cancels.

---

### EmptyState.vue

**File**: `src/components/EmptyState.vue`
**Owner**: frontend-ui

**Props**:
```ts
interface Props {
  context: 'no-matches' | 'no-results' | 'leaderboard-empty' | 'error'
  query?: string          // shown in "no-results" message
}
```

**Emits**: `emit('action')` — CTA button clicked; `emit('retry')` — error retry

**Context → content mapping** (from components.md §19):
| context | Illustration | Message | CTA |
|---------|-------------|---------|-----|
| `no-matches` | Soccer field SVG | "Nessuna partita ancora. Creane una!" | "Nuova partita" (amber) |
| `no-results` | Magnifier SVG | "Nessun utente trovato per «{{ query }}»" | Clear search (ghost) |
| `leaderboard-empty` | Trophy SVG | "Nessuna partita confermata questo periodo." | "Vedi tutto il tempo" |
| `error` | Cloud-X SVG | "Errore nel caricamento. Riprova." | "Riprova" (outlined) |

---

### OfflineBanner.vue

**File**: `src/components/OfflineBanner.vue`
**Owner**: frontend-ui
**Consumed state**: `useUIStore()` — `{ isOffline }`

**No props** (reads directly from store).

**Visibility**: rendered conditionally in `AppLayout` via `v-if="isOffline"`.

**Accessibility** (from components.md §20): `role="status" aria-live="polite"`.

---

### Skeletons

**Files**: `src/components/skeletons/`

#### SkeletonMatchCard.vue
Mimics MatchCard geometry:
- `bg-neutral-200 dark:bg-neutral-700 rounded-xl animate-pulse`
- Two block lines (status + score area), two short lines (avatars), one short line (timestamp)

#### SkeletonLeaderboardRow.vue
Mimics LeaderboardRow geometry:
- Rank number block + avatar circle + two text lines + bar

#### SkeletonProfileHeader.vue
Mimics profile header:
- Large circle (avatar) + two text blocks (name + email)

All use `bg-neutral-200 dark:bg-neutral-700 rounded animate-pulse`.

---

## Composables (frontend-api owned)

This section defines the API contract that frontend-ui depends on.
frontend-api MUST implement these exactly.

### useAuth.ts

```ts
export function useAuth() {
  // reactive state
  isLoggingIn: Ref<boolean>
  loginError: Ref<string | null>

  // PKCE helpers (internal)
  // generatePKCE(): { codeVerifier: string, codeChallenge: string }

  // public methods
  async login(): Promise<void>
    // Flusso B: opens system browser → waits for 'auth-callback' event
    // → POST /connect/exchange → stores tokens → hydrates store → navigates to /

  async logout(): Promise<void>
    // POST /auth/logout → clears store → resets Pinia → navigates to /login

  async refreshTokens(): Promise<void>
    // called by interceptor — not called by UI directly
}
```

**PKCE implementation**:
```ts
// codeVerifier: 43–128 random base64url chars (crypto.getRandomValues)
// codeChallenge: base64url(SHA-256(ASCII(codeVerifier)))
// Stored in memory (module-level variable) during the login flow only
// NOT stored in tauri-plugin-store
```

**POST /connect/exchange contract** (to-be-confirmed with foosball-api team — cr-001):
```
POST /connect/exchange
Content-Type: application/json
Body: { code: string, codeVerifier: string }
Response 200: TokenPair { accessToken, refreshToken, expiresIn }
Response 400: ErrorResponse
Response 401: ErrorResponse
```
This endpoint does not exist in the current `docs/api.yaml` and is blocked by cr-001.
Implementation uses a **mock** in `src/api/auth.ts` controlled by `VITE_AUTH_MOCK=true`.

---

### useMatches.ts

```ts
export function useMatches(options?: { matchId?: MaybeRef<number> }) {
  // if matchId provided: returns single match detail
  // if no matchId: returns paginated list

  // list mode:
  data: UseInfiniteQueryResult<{ pages: { data: MatchSummary[]; pagination: PaginationMeta }[] }>
  flatMatches: ComputedRef<MatchSummary[]>
  isLoading, isError, fetchNextPage, hasNextPage, refetch

  // detail mode:
  match: ComputedRef<MatchDetail | undefined>
  isLoading, isError, refetch
}
```

Query key: `['matches']` (list), `['match', matchId]` (detail).
staleTime: 30s (list), 15s (detail).

---

### useMatchMutations.ts

```ts
export function useMatchMutations() {
  createMatch(matchType: MatchType): Promise<MatchDetail>
    // POST /matches → returns created match
    // on success: invalidates ['matches'] query

  addPlayers(matchId: number, players: MatchPlayer[]): Promise<MatchDetail>
    // POST /matches/:id/players
    // on success: invalidates ['match', matchId]

  updateMatch(matchId: number, payload: { scoreA?: number; scoreB?: number }): Promise<MatchDetail>
    // PATCH /matches/:id
    // on success: invalidates ['match', matchId]

  submitResult(matchId: number, scoreA: number, scoreB: number): Promise<MatchDetail>
    // POST /matches/:id/result
    // on success: invalidates ['match', matchId], ['matches']

  confirmMatch(matchId: number): Promise<ConfirmationStatus>
    // POST /matches/:id/confirmations
    // optimistic update on confirmationStatus
    // on success: invalidates ['match', matchId], ['confirmations', matchId]

  isCreating: Ref<boolean>
  isAddingPlayers: Ref<boolean>
  isUpdating: Ref<boolean>
  isSubmittingResult: Ref<boolean>
  isConfirming: Ref<boolean>
}
```

---

### useConfirmations.ts

```ts
export function useConfirmations(matchId: MaybeRef<number>) {
  confirmationStatus: ComputedRef<ConfirmationStatus | undefined>
  isLoading: Ref<boolean>
  isError: Ref<boolean>
  cancelConfirmation(): Promise<ConfirmationStatus>
    // POST /matches/:id/confirmations/cancel (creator only)
}
```

Query key: `['confirmations', matchId]`. staleTime: 10s.

---

### useLeaderboard.ts

```ts
export function useLeaderboard() {
  activeFilter: Ref<TimeFilter>  // default 'total'

  usersData: ComputedRef<LeaderboardUserEntry[]>
  pairsData: ComputedRef<LeaderboardPairEntry[]>
  isLoadingUsers: Ref<boolean>
  isLoadingPairs: Ref<boolean>
  refetch(): void
}
```

Query keys: `['leaderboard', 'users', filter]`, `['leaderboard', 'pairs', filter]`.
staleTime: 5 minutes.

---

### useUsers.ts

```ts
export function useUsers(options: { query: MaybeRef<string>; limit?: number }) {
  data: ComputedRef<UserProfile[]>
  isLoading: Ref<boolean>
}
```

Uses `GET /matches` + user search (if API provides user search endpoint — falls back to
filtering from a pre-fetched user list if no dedicated endpoint). staleTime: 10s.

Note: `docs/api.yaml` does not expose a `GET /users` list endpoint. `useUsers` must
derive data from available endpoints or the frontend-api team must flag this gap.
Workaround: fetch `GET /auth/me` type data not applicable for list; frontend-api should
check if the API team provides a search endpoint or use a static list from `/auth/me`
profiles cached from match history. **This is a known gap — flag in review.md.**

---

### useProfile.ts

```ts
export function useProfile() {
  profile: ComputedRef<UserProfile | undefined>
  isLoading: Ref<boolean>
  updateProfile(displayName: string): Promise<UserProfile>
    // PATCH /users/me
    // on success: invalidates ['profile'], updates auth store user.displayName
  isUpdating: Ref<boolean>
}
```

Query key: `['profile']`. staleTime: 5 minutes.

---

### useAdmin.ts

```ts
export function useAdmin() {
  matches: ComputedRef<MatchSummary[]>
  isLoading: Ref<boolean>

  overrideResult(matchId: number, scoreA: number, scoreB: number, reason?: string): Promise<{ match: MatchDetail; auditLog: AuditLogEntry }>
    // PATCH /admin/matches/:id/result
    // on success: invalidates ['match', matchId], ['matches'], ['leaderboard']

  deleteMatch(matchId: number): Promise<void>
    // DELETE /admin/matches/:id
    // on success: invalidates ['matches'], removes ['match', matchId] from cache

  getAuditLog(matchId: number): Promise<AuditLogEntry[]>
    // GET /admin/matches/:id/audit

  isOverriding: Ref<boolean>
  isDeleting: Ref<boolean>
}
```

Admin matches query: reuses `['matches']` key with staleTime 0 (always fresh).

---

### useNetwork.ts

```ts
export function useNetwork() {
  isOffline: ComputedRef<boolean>
  // subscribes to window 'online'/'offline' events
  // updates ui Pinia store
}
```

Called once in `App.vue` on mount. No return value consumed by views (views read from `useUIStore()` directly).

---

## Pinia Stores (frontend-api owned)

### auth.ts

```ts
interface AuthState {
  user: UserProfile | null
  isAuthenticated: boolean
  isAdmin: boolean
}
// Actions:
setUser(user: UserProfile): void
clearUser(): void
hydrate(): Promise<void>  // GET /auth/me → setUser; if 401 → clearUser
```

**DOES NOT** hold tokens. Tokens are in `tauri-plugin-store` (`auth.bin` key).
`hydrate()` is called once from `main.ts` before router is mounted.

### theme.ts

```ts
interface ThemeState {
  mode: 'dark' | 'light' | 'system'
}
// Actions:
setMode(mode: ThemeState['mode']): void
  // stores to tauri-plugin-store key 'theme'
  // updates document.documentElement.classList
initTheme(): Promise<void>
  // reads 'theme' from store on startup; falls back to 'system'
```

### ui.ts

```ts
interface UIState {
  isOffline: boolean
}
// Actions:
setOffline(value: boolean): void
```

---

## Global Accessibility Checklist

- All interactive elements: `min-h-[48px] min-w-[48px]`
- Focus ring: `focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500`
- Color contrast: all text ≥ 4.5:1 (AA) on respective backgrounds (verified in system.md)
- `prefers-reduced-motion`: all `animate-*` and `transition-*` classes wrapped in
  `@media (prefers-reduced-motion: reduce) { animation: none; transition: none }`
  via Tailwind `motion-reduce:` variant
- Images/icons: decorative icons use `aria-hidden="true"`; functional icons have `aria-label`
- Forms: every `<input>` has a visible `<label>` or `aria-label`
- Dialogs: `role="dialog"` or `role="alertdialog"`, focus trapped, Escape closes
- Lists: `role="list"` + `role="listitem"` for custom list components

---

## Known Gap — User Search Endpoint

`docs/api.yaml` does not define a `GET /users` or user search endpoint. The
`PlayerPicker` component requires a searchable list of users. **Workaround for
sprint-01**: derive user list from players of previously fetched matches (union of
all `UserProfile` seen in match `.players` arrays, deduplicated by userId). If the
match list is empty, the picker shows an empty state. Frontend-api must implement
this workaround in `useUsers.ts`. This gap is flagged in `review.md` for escalation
to the foosball-api team.
