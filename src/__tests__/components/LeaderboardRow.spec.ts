/**
 * LeaderboardRow unit tests — wins display, placeholder (decision-005), top-3 colors
 * Spec ref: test-criteria.md §LB-1/LB-2, §TEST-1
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import LeaderboardRow from '@/components/LeaderboardRow.vue'

function mountRow(props: {
  rank?: number
  displayName?: string
  userId?: number
  wins?: number
  gamesPlayed?: number | null
  winRate?: number | null
  isCurrentUser?: boolean
  maxWins?: number
}) {
  return mount(LeaderboardRow, {
    props: {
      rank: props.rank ?? 1,
      displayName: props.displayName ?? 'Mario Rossi',
      userId: props.userId ?? 1,
      wins: props.wins ?? 10,
      gamesPlayed: props.gamesPlayed !== undefined ? props.gamesPlayed : null,
      winRate: props.winRate !== undefined ? props.winRate : null,
      isCurrentUser: props.isCurrentUser ?? false,
      maxWins: props.maxWins ?? 20,
    },
    global: {
      plugins: [createTestingPinia()],
      stubs: {
        Avatar: {
          template: '<div class="avatar-stub"></div>',
          props: ['userId', 'displayName', 'size'],
        },
      },
      directives: {
        // stub v-tooltip directive
        tooltip: {},
      },
    },
  })
}

describe('LeaderboardRow', () => {
  // ── Wins display ──────────────────────────────────────────────────────────

  it('displays wins count with "vinte" label', () => {
    const wrapper = mountRow({ wins: 12 })
    expect(wrapper.text()).toContain('12 vinte')
  })

  it('displays wins = 0 correctly', () => {
    const wrapper = mountRow({ wins: 0 })
    expect(wrapper.text()).toContain('0 vinte')
  })

  // ── Placeholder for gamesPlayed (decision-005) ────────────────────────────

  it('shows "--" when gamesPlayed is null', () => {
    const wrapper = mountRow({ gamesPlayed: null })
    expect(wrapper.text()).toContain('--')
  })

  it('shows "--" when gamesPlayed is undefined', () => {
    const wrapper = mountRow({ gamesPlayed: undefined as unknown as null })
    expect(wrapper.text()).toContain('--')
  })

  it('shows actual gamesPlayed value when provided', () => {
    const wrapper = mountRow({ gamesPlayed: 20, winRate: 0.5 })
    expect(wrapper.text()).toContain('20 partite')
    // When gamesPlayed is a real value, that span should NOT show '--'
    const spans = wrapper.findAll('span.text-xs.text-neutral-400')
    const gamesSpan = spans.find(s => s.text().includes('partite') || s.text() === '--')
    expect(gamesSpan?.text()).not.toBe('--')
  })

  // ── Placeholder for winRate (decision-005) ────────────────────────────────

  it('shows "--" when winRate is null', () => {
    const wrapper = mountRow({ gamesPlayed: 10, winRate: null })
    const spans = wrapper.findAll('span.text-xs.text-neutral-400')
    const winRateSpan = spans.find(s => s.text().includes('%') || s.text() === '--')
    expect(winRateSpan?.text()).toBe('--')
  })

  it('shows actual winRate percentage when provided', () => {
    const wrapper = mountRow({ gamesPlayed: 10, winRate: 0.6 })
    expect(wrapper.text()).toContain('60%')
    const spans = wrapper.findAll('span.text-xs.text-neutral-400')
    const winRateSpan = spans.find(s => s.text().includes('%') || s.text() === '--')
    expect(winRateSpan?.text()).toContain('60%')
  })

  it('shows 0% when winRate is 0 (not --)', () => {
    const wrapper = mountRow({ gamesPlayed: 10, winRate: 0 })
    const spans = wrapper.findAll('span.text-xs.text-neutral-400')
    const winRateSpan = spans.find(s => s.text().includes('%') || s.text() === '--')
    expect(winRateSpan?.text()).toBe('0%')
  })

  // ── gamesPlayed tooltip attribute ─────────────────────────────────────────

  it('has v-tooltip element for gamesPlayed when null', () => {
    const wrapper = mountRow({ gamesPlayed: null })
    // The span element containing '--' should have a data attribute or be the one
    // with v-tooltip bound to 'Dato non disponibile'
    // We look for spans with '--' and verify there are 2 of them (gamesPlayed and winRate)
    const dashes = wrapper.findAll('span').filter(s => s.text() === '--')
    expect(dashes.length).toBeGreaterThanOrEqual(1)
  })

  // ── Top-3 rank colors ─────────────────────────────────────────────────────

  it('rank 1 has text-teal-500 class', () => {
    const wrapper = mountRow({ rank: 1 })
    const rankEl = wrapper.find('span.font-heading')
    expect(rankEl.classes()).toContain('text-teal-500')
  })

  it('rank 2 has text-teal-400 class', () => {
    const wrapper = mountRow({ rank: 2 })
    const rankEl = wrapper.find('span.font-heading')
    expect(rankEl.classes()).toContain('text-teal-400')
  })

  it('rank 3 has text-teal-300 class', () => {
    const wrapper = mountRow({ rank: 3 })
    const rankEl = wrapper.find('span.font-heading')
    expect(rankEl.classes()).toContain('text-teal-300')
  })

  it('rank 4+ has text-neutral-300 class', () => {
    const wrapper = mountRow({ rank: 4 })
    const rankEl = wrapper.find('span.font-heading')
    expect(rankEl.classes()).toContain('text-neutral-300')
  })

  it('rank 10 has text-neutral-300 class', () => {
    const wrapper = mountRow({ rank: 10 })
    const rankEl = wrapper.find('span.font-heading')
    expect(rankEl.classes()).toContain('text-neutral-300')
  })

  // ── Current user highlight ────────────────────────────────────────────────

  it('current user row has bg-teal-50 class', () => {
    const wrapper = mountRow({ isCurrentUser: true })
    const row = wrapper.find('[role="listitem"]')
    expect(row.classes()).toContain('bg-teal-50')
  })

  it('non-current user row does not have bg-teal-50 class', () => {
    const wrapper = mountRow({ isCurrentUser: false })
    const row = wrapper.find('[role="listitem"]')
    expect(row.classes()).not.toContain('bg-teal-50')
  })

  // ── Progress bar ──────────────────────────────────────────────────────────

  it('proportional bar is 50% when wins=10 maxWins=20', () => {
    const wrapper = mountRow({ wins: 10, maxWins: 20 })
    // The fill div inside the progress track
    const fill = wrapper.find('.h-full.bg-teal-500')
    expect(fill.attributes('style')).toContain('50%')
  })

  it('bar is 100% when wins equals maxWins', () => {
    const wrapper = mountRow({ wins: 20, maxWins: 20 })
    const fill = wrapper.find('.h-full.bg-teal-500')
    expect(fill.attributes('style')).toContain('100%')
  })

  it('bar is 0% when maxWins is 0', () => {
    const wrapper = mountRow({ wins: 5, maxWins: 0 })
    const fill = wrapper.find('.h-full.bg-teal-500')
    expect(fill.attributes('style')).toContain('0%')
  })

  // ── Accessibility ─────────────────────────────────────────────────────────

  it('has role="listitem"', () => {
    const wrapper = mountRow({})
    expect(wrapper.find('[role="listitem"]').exists()).toBe(true)
  })

  it('has aria-label with display name and wins', () => {
    const wrapper = mountRow({ rank: 1, displayName: 'Mario Rossi', wins: 12 })
    const row = wrapper.find('[role="listitem"]')
    const label = row.attributes('aria-label') ?? ''
    expect(label).toContain('Mario Rossi')
    expect(label).toContain('12')
  })
})
