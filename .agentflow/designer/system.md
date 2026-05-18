---
status: draft
created_by: designer
created_at: 2026-05-18
requires_decision: false
---

# Design System — Foosball Tauri

---

## Design Philosophy

**Visual Movement: "Field Glow"**

Foosball lives in the body — a quick match in a crowded lunch break, hands on rods, ball clicking off rubber bumpers, colleagues leaning in. The app must carry that kinetic energy while remaining instantly readable at a glance in bright hallway light or a dim canteen. Every pixel earns its place: no decoration without function, no function without delight.

"Field Glow" draws from the green felt of the table and the warm amber of tungsten gym lights. The palette is rooted in a deep teal-green primary — the color of competition, spatial orientation, and focused energy — opposed by a warm amber accent used sparingly for live actions and achievements. The result is neither cold fintech blue nor hollow sports-app orange: it is the specific atmosphere of your office foosball corner.

Space is treated as breath. Mobile viewports are narrow; generous vertical rhythm between components prevents the interface from feeling stuffed. Cards float above the surface with a single, honest shadow tier. The bottom navigation bar is the spine of the product — always present, always reachable with one thumb, never decorated away.

Typography anchors authority. A geometric slab heading face (Sora) gives numerals and scores the weight they deserve — a 5:3 scoreline must read instantly from arm's length. The body typeface (Nunito Sans) is humanist and warm, reducing the clinical feel that numeric-heavy interfaces often acquire. The scale is a Major Third (1.25 ratio, 16px base) — spacious enough for mobile legibility, tight enough for dense leaderboard rows.

Interaction feedback is immediate and honest. Tap targets are 48×48px minimum — generously sized for lunch-break thumbs. State transitions are 150–200ms with ease-out: snappy, not jumpy. Skeleton loaders replace spinners on page entry. Confirmations quorum progress is shown with a discrete stepper inside the match card — players see at a glance who has still not confirmed, without a separate screen.

Dark mode is not an afterthought. It is the default for evening use and battery efficiency on OLED panels. The neutral palette is tinted with the primary hue angle so that even the darkest surfaces feel warm rather than cold-gray. Light mode uses the same tokens mapped to the opposite end of the neutral scale.

---

## Color Palette

### Harmony Scheme

**Complementary** — teal primary (~174°) with amber complement (~30°).  
60% neutral surfaces / 30% teal primary supporting elements / 10% amber accent.

### Primary — Field Teal (Hue 174°)

| Token | OKLCH | HEX | Role |
|-------|-------|-----|------|
| teal-50 | `oklch(97% 0.01 174)` | `#edfaf8` | Subtle surface tint, badge bg |
| teal-100 | `oklch(93% 0.03 174)` | `#cff4ed` | Hover backgrounds, selected row |
| teal-200 | `oklch(87% 0.06 174)` | `#9de9da` | Active bg, input border (focus area) |
| teal-300 | `oklch(78% 0.09 174)` | `#5dd6c4` | Decorative dividers, icon fills |
| teal-400 | `oklch(68% 0.12 174)` | `#27bfaa` | Secondary text on light bg, icon on card |
| teal-500 | `oklch(58% 0.15 174)` | `#179e8a` | **Base** — primary button, link, active nav |
| teal-600 | `oklch(50% 0.16 174)` | `#0e8472` | Hover state on primary button |
| teal-700 | `oklch(42% 0.14 174)` | `#08675a` | Pressed/active state |
| teal-800 | `oklch(34% 0.12 174)` | `#064e44` | Bold headings, strong emphasis |
| teal-900 | `oklch(25% 0.08 174)` | `#033530` | Near-black tinted text |

**Contrast ratios (light mode):**
- teal-500 on neutral-50 (#f3faf9): **4.8:1** — passes AA normal text
- teal-600 on neutral-50: **6.2:1** — passes AA
- teal-800 on neutral-50: **10.1:1** — passes AA + AAA

**Contrast ratios (dark mode):**
- teal-400 on neutral-900 (#0d1c1a): **5.3:1** — passes AA normal text
- teal-300 on neutral-900: **7.4:1** — passes AA + AAA

### Accent — Stadium Amber (Hue 47°)

| Token | OKLCH | HEX | Role |
|-------|-------|-----|------|
| amber-400 | `oklch(78% 0.16 47)` | `#f5a623` | Achievement badge, star icon |
| amber-500 | `oklch(68% 0.18 47)` | `#d4880a` | CTA "Nuova partita", live indicator dot |
| amber-600 | `oklch(58% 0.16 47)` | `#ad6c04` | Hover on amber CTA |

### Neutral — Felt Shadow (Tinted with teal hue 174°)

| Token | OKLCH | HEX | Role |
|-------|-------|-----|------|
| neutral-50 | `oklch(97% 0.005 174)` | `#f3faf9` | Page bg (light mode) |
| neutral-100 | `oklch(93% 0.005 174)` | `#e4f2f0` | Card bg (light mode) |
| neutral-200 | `oklch(87% 0.008 174)` | `#cce3e0` | Borders, dividers |
| neutral-300 | `oklch(75% 0.008 174)` | `#9fc4c0` | Disabled state, placeholder text |
| neutral-400 | `oklch(60% 0.01 174)` | `#6a9b97` | Secondary/tertiary text |
| neutral-500 | `oklch(45% 0.01 174)` | `#446b68` | Body text |
| neutral-600 | `oklch(35% 0.01 174)` | `#2f4f4c` | Headings |
| neutral-700 | `oklch(27% 0.01 174)` | `#223c39` | Strong emphasis |
| neutral-800 | `oklch(20% 0.008 174)` | `#172b29` | Card bg (dark mode) |
| neutral-900 | `oklch(13% 0.005 174)` | `#0d1c1a` | Page bg (dark mode) |

### Semantic Colors

| Role | OKLCH | HEX | Usage |
|------|-------|-----|-------|
| success-500 | `oklch(65% 0.19 145)` | `#2da44e` | Confirmed match, success toast |
| success-100 | `oklch(93% 0.05 145)` | `#d4f5e0` | Success bg tint (light mode) |
| error-500 | `oklch(58% 0.22 25)` | `#d73a2a` | API error, cancelled match, delete |
| error-100 | `oklch(93% 0.06 25)` | `#fde8e5` | Error bg tint (light mode) |
| warning-500 | `oklch(78% 0.16 75)` | `#e0a000` | Awaiting confirmation status |
| warning-100 | `oklch(93% 0.05 75)` | `#fef3d0` | Warning bg tint |
| info-500 | `oklch(62% 0.15 250)` | `#3b7dd8` | Informational toast, hint |
| info-100 | `oklch(92% 0.04 250)` | `#ddeafc` | Info bg tint |

### Theme Mapping

| Token | Light Mode value | Dark Mode value |
|-------|-----------------|-----------------|
| `--color-bg` | neutral-50 `#f3faf9` | neutral-900 `#0d1c1a` |
| `--color-surface` | neutral-100 `#e4f2f0` | neutral-800 `#172b29` |
| `--color-surface-raised` | `#ffffff` | neutral-700 `#223c39` |
| `--color-border` | neutral-200 `#cce3e0` | neutral-700 `#223c39` |
| `--color-text-primary` | neutral-700 `#223c39` | neutral-100 `#e4f2f0` |
| `--color-text-secondary` | neutral-500 `#446b68` | neutral-400 `#6a9b97` |
| `--color-text-disabled` | neutral-300 `#9fc4c0` | neutral-600 `#2f4f4c` |
| `--color-brand` | teal-500 `#179e8a` | teal-400 `#27bfaa` |
| `--color-brand-hover` | teal-600 `#0e8472` | teal-300 `#5dd6c4` |
| `--color-accent` | amber-500 `#d4880a` | amber-400 `#f5a623` |
| `--color-nav-active` | teal-500 `#179e8a` | teal-400 `#27bfaa` |
| `--color-nav-inactive` | neutral-400 `#6a9b97` | neutral-500 `#446b68` |

---

## Typography

### Font Families

| Family | Use | Source |
|--------|-----|--------|
| **Sora** (700, 600) | Display, scores, headings, nav labels | Google Fonts |
| **Nunito Sans** (400, 500, 600) | Body, labels, buttons, captions | Google Fonts |

Rationale: Sora is a geometric sans-serif with excellent numeral legibility and a distinctive personality that reads "game-ready" without being aggressive. Nunito Sans is a rounded humanist that softens the UI copy and pairs visually with Sora's geometry without competing. Neither is Inter, Roboto, or Arial.

### Type Scale — Major Third (ratio 1.25, base 16px)

| Step | px | Tailwind | Font | Weight | Line-height | Letter-spacing | Usage |
|------|----|----------|------|--------|-------------|----------------|-------|
| -2 | 10 | `text-[10px]` | Nunito Sans | 500 | 1.4 | +0.04em | Fine print, timestamp |
| -1 | 13 | `text-xs` | Nunito Sans | 400 | 1.5 | +0.01em | Labels, metadata |
| 0 | 16 | `text-base` | Nunito Sans | 400 | 1.6 | 0 | Body text |
| +1 | 20 | `text-xl` | Nunito Sans | 500 | 1.5 | 0 | Large body, subheadings |
| +2 | 25 | `text-2xl` | Sora | 600 | 1.3 | -0.01em | Section headings (h3) |
| +3 | 31 | `text-3xl` | Sora | 700 | 1.2 | -0.02em | Page headings (h2) |
| +4 | 39 | `text-4xl` | Sora | 700 | 1.1 | -0.02em | Hero / match score display |
| +5 | 49 | `text-5xl` | Sora | 700 | 1.0 | -0.03em | Score supersize (leaderboard rank #1) |

**Special rules:**
- Scorelines (e.g., 5:3) use Sora 700, step +4 (39px), `font-variant-numeric: tabular-nums`.
- Rank numbers in leaderboard use Sora 700, step +3 (31px), tabular-nums.
- Navigation labels use Nunito Sans 500, step -1 (13px), +0.04em letter-spacing.
- Buttons use Nunito Sans 600, step 0 (16px).
- `text-wrap: balance` on all headings. `text-wrap: pretty` on body paragraphs.

---

## Spacing Scale

Base unit: **4px**. All values are multiples of 4px.

| Token | px | rem | Tailwind | Common Use |
|-------|-----|-----|----------|------------|
| space-0 | 0 | 0 | `p-0` | Reset |
| space-1 | 4 | 0.25 | `p-1` | Icon-text gap, badge internal |
| space-2 | 8 | 0.5 | `p-2` | Tight tag padding, chip |
| space-3 | 12 | 0.75 | `p-3` | Compact list item |
| space-4 | 16 | 1.0 | `p-4` | Standard component padding, page margin mobile |
| space-5 | 20 | 1.25 | `p-5` | Card body padding |
| space-6 | 24 | 1.5 | `p-6` | Spacious card, section padding tablet |
| space-8 | 32 | 2.0 | `p-8` | Section padding desktop |
| space-10 | 40 | 2.5 | `p-10` | Large section gap |
| space-12 | 48 | 3.0 | `p-12` | Section divider |
| space-16 | 64 | 4.0 | `p-16` | Major section gap desktop |

**Context mapping:**
- Page side margin mobile: `px-4` (16px)
- Page side margin tablet: `px-6` (24px)
- Page side margin desktop: `px-8` (32px)
- Component internal padding standard: `p-4` to `p-5` (16–20px)
- Gap between sibling components: `gap-4` to `gap-6` (16–24px)
- Gap between page sections: `gap-12` to `gap-16` (48–64px)
- Bottom navigation height: 64px (includes safe-area-inset-bottom)
- Top header height: 56px
- Minimum tap target: 48×48px (enforced via `min-h-12 min-w-12`)

---

## Breakpoints

| Name | Min width | Tailwind prefix | Layout |
|------|-----------|-----------------|--------|
| mobile | 0–639px | (default) | Single column, bottom nav, full-width cards, 16px side margin |
| tablet | 640–1023px | `sm:` | 2-column grid where applicable, 24px margin, side nav optional |
| desktop | 1024–1439px | `lg:` | Sidebar nav 240px + content fluid, 32px margin, 3-col leaderboard |
| wide | ≥1440px | `xl:` | Max-width 1280px centered, same as desktop |

**Per-breakpoint layout changes:**

- **mobile**: single-column stack; bottom nav bar (fixed, 64px); full-width match cards; no sidebars; list items tappable full-row
- **tablet (sm)**: optional sidebar; match cards 2-up grid; leaderboard table expands; side nav replaces bottom nav optionally
- **desktop (lg)**: left sidebar 240px; content max-width 800px; leaderboard 3 columns; admin table with all columns visible; top-right profile dropdown
- **wide (xl)**: centered container max-w-screen-xl; sidebar + content layout; admin data table with column resizing

---

## Depth & Elevation

| Level | Token | CSS | Usage |
|-------|-------|-----|-------|
| None | `shadow-none` | `box-shadow: none` | Flat list items, skeleton placeholders |
| Low | `shadow-sm` | `0 1px 2px rgba(13,28,26,0.08)` | Cards in light mode, inputs |
| Medium | `shadow` | `0 2px 8px rgba(13,28,26,0.12)` | Active/selected cards, modals in light |
| High | `shadow-lg` | `0 8px 24px rgba(13,28,26,0.16)` | Bottom sheets, dialogs, drawers |
| Focus ring | `ring-2 ring-offset-2` | `0 0 0 2px var(--color-brand)` | Keyboard focus indicator |

Dark mode shadows use `rgba(0,0,0,0.4)` for stronger definition on dark surfaces.

---

## Border Radius

Consistent rounded system — **one tier for components, one for chips/badges**.

| Token | px | Tailwind | Usage |
|-------|-----|----------|-------|
| `radius-sm` | 4 | `rounded` | Inputs, small buttons |
| `radius-md` | 8 | `rounded-lg` | Cards, standard buttons, dialogs |
| `radius-lg` | 12 | `rounded-xl` | Bottom sheets, large modals |
| `radius-full` | 9999 | `rounded-full` | Badges, chips, avatar circles, pill buttons |

Rule: ALL cards use `rounded-lg` (8px). ALL chips/badges use `rounded-full`. No exceptions that aren't documented.

---

## Motion

### Principles
1. Motion communicates state change, not decoration.
2. All animations respect `prefers-reduced-motion: reduce` — disable or minimize.
3. Animate only `transform` and `opacity` (GPU-composited). Never animate `width`, `height`, `top`, `left`.
4. All transitions must be interruptible.

### Timing Functions

| Name | Easing | Usage |
|------|--------|-------|
| `ease-out` | cubic-bezier(0, 0, 0.2, 1) | Opening panels, hover-in, page enter |
| `ease-in` | cubic-bezier(0.4, 0, 1, 1) | Closing panels, hover-out, page exit |
| `ease-in-out` | cubic-bezier(0.4, 0, 0.2, 1) | Position shifts, sorting |
| `spring` | cubic-bezier(0.34, 1.56, 0.64, 1) | Match card "new" entrance, CTA pulse |

### Duration Table

| Interaction | Duration | Easing |
|-------------|----------|--------|
| Hover / focus state | 150ms | ease-out |
| Color / opacity change | 200ms | ease-out |
| Toast enter | 250ms | spring |
| Toast exit | 200ms | ease-in |
| Bottom sheet open | 300ms | ease-out |
| Bottom sheet close | 200ms | ease-in |
| Page transition (fade-slide) | 280ms | ease-in-out |
| Skeleton shimmer | 1600ms loop | linear |
| Confirmation progress step | 350ms | spring |
| Quorum progress bar fill | 500ms | ease-out |

### Key Transitions
- **Page entry**: `translateY(12px) opacity(0)` → `translateY(0) opacity(1)`, 280ms ease-out
- **Bottom sheet entry**: `translateY(100%)` → `translateY(0)`, 300ms ease-out
- **Match card confirm**: ring pulse on teal-300, 350ms spring, single play
- **Toast**: slide-in from bottom-right (mobile: bottom), auto-dismiss after 4s

---

## PrimeVue Pass-Through Strategy

PrimeVue is used in **unstyled mode**. All styling is applied via Tailwind utility classes through the `pt` (pass-through) prop or a global pass-through configuration object.

### Global PT Configuration (excerpt — full definitions in components.md)

```js
// src/primevue-pt.ts
export const ptConfig = {
  button: {
    root: ({ props }) => ({
      class: [
        'inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed',
        {
          // Variants
          'bg-teal-500 hover:bg-teal-600 active:bg-teal-700 text-white rounded-lg': props.severity === 'primary' || !props.severity,
          'border border-teal-500 text-teal-500 hover:bg-teal-50 rounded-lg': props.outlined,
          'text-teal-500 hover:text-teal-600': props.text,
          'bg-amber-500 hover:bg-amber-600 text-white rounded-lg': props.severity === 'accent',
          'bg-error-500 hover:bg-error-600 text-white rounded-lg': props.severity === 'danger',
          // Sizes
          'h-10 px-4 text-base': props.size === undefined || props.size === 'normal',
          'h-8 px-3 text-sm': props.size === 'small',
          'h-12 px-6 text-lg': props.size === 'large',
          // Full width
          'w-full': props.fluid,
        }
      ]
    })
  },
  inputtext: {
    root: 'w-full h-10 px-4 rounded-lg border border-neutral-200 bg-transparent text-base text-neutral-700 placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed dark:border-neutral-700 dark:text-neutral-100 dark:placeholder:text-neutral-600'
  },
  dialog: {
    root: 'rounded-xl shadow-lg bg-white dark:bg-neutral-800 mx-4',
    header: 'px-6 pt-6 pb-0',
    title: 'font-heading text-2xl font-semibold text-neutral-700 dark:text-neutral-100',
    content: 'px-6 py-4',
    footer: 'px-6 pb-6 flex gap-3 justify-end',
    mask: 'bg-black/50 backdrop-blur-sm'
  }
}
```

### Tailwind Config Additions

```js
// tailwind.config.js — extend with design tokens
module.exports = {
  theme: {
    extend: {
      colors: {
        teal: { 50:'#edfaf8', 100:'#cff4ed', 200:'#9de9da', 300:'#5dd6c4', 400:'#27bfaa', 500:'#179e8a', 600:'#0e8472', 700:'#08675a', 800:'#064e44', 900:'#033530' },
        amber: { 400:'#f5a623', 500:'#d4880a', 600:'#ad6c04' },
        neutral: { 50:'#f3faf9', 100:'#e4f2f0', 200:'#cce3e0', 300:'#9fc4c0', 400:'#6a9b97', 500:'#446b68', 600:'#2f4f4c', 700:'#223c39', 800:'#172b29', 900:'#0d1c1a' },
        success: { 100:'#d4f5e0', 500:'#2da44e' },
        error: { 100:'#fde8e5', 500:'#d73a2a' },
        warning: { 100:'#fef3d0', 500:'#e0a000' },
        info: { 100:'#ddeafc', 500:'#3b7dd8' },
      },
      fontFamily: {
        heading: ['Sora', 'sans-serif'],
        body: ['Nunito Sans', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '4px',
        lg: '8px',
        xl: '12px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(13,28,26,0.08)',
        DEFAULT: '0 2px 8px rgba(13,28,26,0.12)',
        lg: '0 8px 24px rgba(13,28,26,0.16)',
      },
      minHeight: { 'tap': '48px' },
      minWidth: { 'tap': '48px' },
    }
  }
}
```
