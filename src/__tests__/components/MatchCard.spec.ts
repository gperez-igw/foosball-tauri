/**
 * MatchCard unit tests — covers all 5 status variants and admin variant
 * Spec ref: test-criteria.md §TEST-1
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import MatchCard from '@/components/MatchCard.vue'
import type { MatchSummary } from '@/api/types'

function makeMatch(overrides: Partial<MatchSummary> = {}): MatchSummary {
  return {
    id: 1,
    matchType: '2v2',
    status: 'draft',
    scoreA: null,
    scoreB: null,
    createdBy: 1,
    createdAt: new Date().toISOString(),
    confirmedAt: null,
    ...overrides,
  }
}

function mountCard(match: MatchSummary, variant: 'default' | 'compact' | 'admin' = 'default') {
  return mount(MatchCard, {
    props: { match, variant },
    global: {
      plugins: [createTestingPinia()],
      stubs: {
        StatusBadge: {
          template: '<span :data-status="status" class="status-badge">{{ status }}</span>',
          props: ['status'],
        },
      },
    },
  })
}

describe('MatchCard', () => {
  // ── Status variant rendering ──────────────────────────────────────────────

  it('renders draft status badge', () => {
    const wrapper = mountCard(makeMatch({ status: 'draft' }))
    expect(wrapper.find('[data-status="draft"]').exists()).toBe(true)
  })

  it('renders playing status badge', () => {
    const wrapper = mountCard(makeMatch({ status: 'playing' }))
    expect(wrapper.find('[data-status="playing"]').exists()).toBe(true)
  })

  it('renders awaiting_confirmation status badge', () => {
    const wrapper = mountCard(makeMatch({ status: 'awaiting_confirmation' }))
    expect(wrapper.find('[data-status="awaiting_confirmation"]').exists()).toBe(true)
  })

  it('renders confirmed status badge', () => {
    const wrapper = mountCard(makeMatch({ status: 'confirmed' }))
    expect(wrapper.find('[data-status="confirmed"]').exists()).toBe(true)
  })

  it('renders cancelled status badge', () => {
    const wrapper = mountCard(makeMatch({ status: 'cancelled' }))
    expect(wrapper.find('[data-status="cancelled"]').exists()).toBe(true)
  })

  // ── Score display ─────────────────────────────────────────────────────────

  it('does not show score when both are null', () => {
    const wrapper = mountCard(makeMatch({ scoreA: null, scoreB: null }))
    // The score display element should not exist
    const scoreDiv = wrapper.find('[aria-label^="Risultato"]')
    expect(scoreDiv.exists()).toBe(false)
  })

  it('shows score when both are present', () => {
    const wrapper = mountCard(makeMatch({ scoreA: 5, scoreB: 3 }))
    expect(wrapper.text()).toContain('5')
    expect(wrapper.text()).toContain('3')
  })

  // ── Quorum progress bar ───────────────────────────────────────────────────

  it('shows quorum progress bar when awaiting_confirmation', () => {
    const wrapper = mountCard(makeMatch({ status: 'awaiting_confirmation' }))
    expect(wrapper.find('[role="progressbar"]').exists()).toBe(true)
  })

  it('does not show quorum progress bar for non-awaiting statuses', () => {
    const wrapper = mountCard(makeMatch({ status: 'confirmed' }))
    expect(wrapper.find('[role="progressbar"]').exists()).toBe(false)
  })

  // ── Admin variant ─────────────────────────────────────────────────────────

  it('shows overflow button in admin variant', () => {
    const wrapper = mountCard(makeMatch(), 'admin')
    const btn = wrapper.find('button[aria-label="Opzioni partita"]')
    expect(btn.exists()).toBe(true)
  })

  it('does not show overflow button in default variant', () => {
    const wrapper = mountCard(makeMatch(), 'default')
    const btn = wrapper.find('button[aria-label="Opzioni partita"]')
    expect(btn.exists()).toBe(false)
  })

  it('emits overflow event when overflow button is clicked', async () => {
    const wrapper = mountCard(makeMatch(), 'admin')
    const btn = wrapper.find('button[aria-label="Opzioni partita"]')
    await btn.trigger('click')
    expect(wrapper.emitted('overflow')).toHaveLength(1)
  })

  // ── Click / keyboard ──────────────────────────────────────────────────────

  it('emits click event when card is clicked', async () => {
    const wrapper = mountCard(makeMatch())
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('emits click on Enter keydown', async () => {
    const wrapper = mountCard(makeMatch())
    await wrapper.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('emits click on Space keydown', async () => {
    const wrapper = mountCard(makeMatch())
    await wrapper.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  // ── Accessibility ─────────────────────────────────────────────────────────

  it('has role button and tabindex 0', () => {
    const wrapper = mountCard(makeMatch())
    const article = wrapper.find('article')
    expect(article.attributes('role')).toBe('button')
    expect(article.attributes('tabindex')).toBe('0')
  })

  it('has an aria-label', () => {
    const wrapper = mountCard(makeMatch({ matchType: '2v2', status: 'draft' }))
    const article = wrapper.find('article')
    expect(article.attributes('aria-label')).toBeTruthy()
  })

  // ── Timestamp ─────────────────────────────────────────────────────────────

  it('renders a time element', () => {
    const wrapper = mountCard(makeMatch())
    expect(wrapper.find('time').exists()).toBe(true)
  })
})
