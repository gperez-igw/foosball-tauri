/**
 * QuorumPanel unit tests — confirmed/pending avatars, button visibility
 * Spec ref: test-criteria.md §MATCH-4, §TEST-1
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import QuorumPanel from '@/components/QuorumPanel.vue'
import type { ConfirmationStatus, MatchPlayer } from '@/api/types'

function makeStatus(overrides: Partial<ConfirmationStatus> = {}): ConfirmationStatus {
  return {
    matchId: 1,
    totalPlayers: 4,
    confirmedCount: 0,
    quorumRequired: 3,
    quorumReached: false,
    confirmations: [],
    ...overrides,
  }
}

const playerA1: MatchPlayer = { userId: 1, team: 'A', slot: 1 }
const playerA2: MatchPlayer = { userId: 2, team: 'A', slot: 2 }
const playerB1: MatchPlayer = { userId: 3, team: 'B', slot: 1 }
const playerB2: MatchPlayer = { userId: 4, team: 'B', slot: 2 }
const allPlayers = [playerA1, playerA2, playerB1, playerB2]

function mountPanel(
  status: ConfirmationStatus,
  currentUserId: number,
  matchPlayers: MatchPlayer[] = allPlayers,
) {
  return mount(QuorumPanel, {
    props: { status, currentUserId, matchPlayers },
    global: {
      plugins: [createTestingPinia()],
      stubs: {
        Avatar: {
          template: '<div class="avatar-stub" :data-userid="userId" :data-confirmed="confirmed" :data-pending="pending"></div>',
          props: ['userId', 'displayName', 'size', 'confirmed', 'pending'],
        },
        StatusBadge: {
          template: '<span class="status-badge-stub" :data-label="label" :data-variant="variant">{{ label }}</span>',
          props: ['label', 'variant'],
        },
      },
    },
  })
}

describe('QuorumPanel', () => {
  // ── Progress bar ──────────────────────────────────────────────────────────

  it('renders progress bar with correct aria attributes', () => {
    const status = makeStatus({ confirmedCount: 2, quorumRequired: 3 })
    const wrapper = mountPanel(status, 1)
    const bar = wrapper.find('[role="progressbar"]')
    expect(bar.exists()).toBe(true)
    expect(bar.attributes('aria-valuenow')).toBe('2')
    expect(bar.attributes('aria-valuemax')).toBe('3')
    expect(bar.attributes('aria-valuemin')).toBe('0')
  })

  it('sets progress bar width to approximately 67% when 2 of 3 confirmed', () => {
    const status = makeStatus({ confirmedCount: 2, quorumRequired: 3 })
    const wrapper = mountPanel(status, 1)
    // The inner fill div is the child of the progressbar
    const fill = wrapper.find('[role="progressbar"] > div')
    expect(fill.attributes('style')).toContain('67%')
  })

  it('shows 0% width when 0 of 3 confirmed', () => {
    const status = makeStatus({ confirmedCount: 0, quorumRequired: 3 })
    const wrapper = mountPanel(status, 1)
    const fill = wrapper.find('[role="progressbar"] > div')
    expect(fill.attributes('style')).toContain('0%')
  })

  // ── Confirm button visibility ─────────────────────────────────────────────

  it('shows confirm button when current user is a player and has NOT confirmed', () => {
    const status = makeStatus({
      confirmations: [],
      confirmedCount: 0,
    })
    const wrapper = mountPanel(status, 1)
    expect(wrapper.find('button').exists()).toBe(true)
    expect(wrapper.text()).toContain('Conferma Risultato')
  })

  it('hides confirm button when current user has already confirmed', () => {
    const status = makeStatus({
      confirmations: [{ userId: 1, confirmedAt: new Date().toISOString() }],
      confirmedCount: 1,
    })
    const wrapper = mountPanel(status, 1)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('shows "Hai confermato" badge after confirming (and quorum not yet reached)', () => {
    const status = makeStatus({
      confirmations: [{ userId: 1, confirmedAt: new Date().toISOString() }],
      confirmedCount: 1,
      quorumReached: false,
    })
    const wrapper = mountPanel(status, 1)
    const badge = wrapper.find('[data-label="Hai confermato"]')
    expect(badge.exists()).toBe(true)
  })

  it('hides confirm button for non-player observer', () => {
    // userId 99 is not in matchPlayers
    const status = makeStatus({ confirmations: [], confirmedCount: 0 })
    const wrapper = mountPanel(status, 99)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  // ── Quorum reached state ──────────────────────────────────────────────────

  it('shows "Quorum raggiunto" badge when quorumReached is true', () => {
    const status = makeStatus({
      confirmedCount: 3,
      quorumReached: true,
      confirmations: [
        { userId: 1, confirmedAt: new Date().toISOString() },
        { userId: 2, confirmedAt: new Date().toISOString() },
        { userId: 3, confirmedAt: new Date().toISOString() },
      ],
    })
    const wrapper = mountPanel(status, 1)
    const badge = wrapper.find('[data-label="Quorum raggiunto"]')
    expect(badge.exists()).toBe(true)
  })

  // ── Confirm emit ──────────────────────────────────────────────────────────

  it('emits confirm when confirm button is tapped', async () => {
    const status = makeStatus({ confirmations: [], confirmedCount: 0 })
    const wrapper = mountPanel(status, 1)
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })

  // ── Avatar states ─────────────────────────────────────────────────────────

  it('renders confirmed avatar for a user that has confirmed', () => {
    const status = makeStatus({
      confirmations: [{ userId: 1, confirmedAt: new Date().toISOString() }],
      confirmedCount: 1,
    })
    const wrapper = mountPanel(status, 2)
    const avatar = wrapper.find('[data-userid="1"]')
    expect(avatar.attributes('data-confirmed')).toBe('true')
    expect(avatar.attributes('data-pending')).toBe('false')
  })

  it('renders pending avatar for a user that has NOT confirmed', () => {
    const status = makeStatus({ confirmations: [], confirmedCount: 0 })
    const wrapper = mountPanel(status, 99) // non-player observer
    const avatar = wrapper.find('[data-userid="1"]')
    expect(avatar.attributes('data-pending')).toBe('true')
    expect(avatar.attributes('data-confirmed')).toBe('false')
  })
})
