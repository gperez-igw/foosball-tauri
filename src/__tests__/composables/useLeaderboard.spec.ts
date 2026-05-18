/**
 * useLeaderboard composable unit tests
 * Covers: LB-1/LB-2 (filter change, cache keys) from test-criteria.md
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import { setActivePinia, createPinia } from 'pinia'
import { getMockStore } from '../setup'

vi.mock('@/api/leaderboard', () => ({
  getLeaderboardUsers: vi.fn(),
  getLeaderboardPairs: vi.fn(),
}))

function createWrapper() {
  const pinia = createPinia()
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: 0 } },
  })
  return { pinia, queryClient }
}

describe('useLeaderboard', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    getMockStore().reset()
    vi.clearAllMocks()
  })

  it('Test 7 — filter change triggers refetch with new query key', async () => {
    const { getLeaderboardUsers, getLeaderboardPairs } = await import('@/api/leaderboard')

    vi.mocked(getLeaderboardUsers).mockResolvedValue({
      filter: 'total',
      data: [{ rank: 1, userId: 1, displayName: 'Mario', wins: 10 }],
      generatedAt: new Date().toISOString(),
    })
    vi.mocked(getLeaderboardPairs).mockResolvedValue({
      filter: 'total',
      data: [],
      generatedAt: new Date().toISOString(),
    })

    const { pinia, queryClient } = createWrapper()

    type LeaderboardResult = {
      activeFilter: { value: string }
      usersData: { value: unknown[] }
      pairsData: { value: unknown[] }
      refetch: () => void
    }
    let leaderboardComposable: LeaderboardResult | null = null

    const { useLeaderboard } = await import('@/composables/useLeaderboard')

    const TestComponent = defineComponent({
      setup() {
        leaderboardComposable = useLeaderboard() as unknown as LeaderboardResult
        return {}
      },
      template: '<div></div>',
    })

    mount(TestComponent, {
      global: {
        plugins: [pinia, [VueQueryPlugin, { queryClient }]],
      },
    })

    await nextTick()
    await new Promise((r) => setTimeout(r, 50))

    // Initially uses 'total' filter
    expect(getLeaderboardUsers).toHaveBeenCalledWith(
      expect.objectContaining({ filter: 'total' })
    )

    // Reset and change filter
    vi.clearAllMocks()
    vi.mocked(getLeaderboardUsers).mockResolvedValue({
      filter: 'week',
      data: [],
      generatedAt: new Date().toISOString(),
    })
    vi.mocked(getLeaderboardPairs).mockResolvedValue({
      filter: 'week',
      data: [],
      generatedAt: new Date().toISOString(),
    })

    const lb = leaderboardComposable as unknown as LeaderboardResult
    lb.activeFilter.value = 'week'

    await nextTick()
    await new Promise((r) => setTimeout(r, 50))

    // Should fetch with 'week' filter
    expect(getLeaderboardUsers).toHaveBeenCalledWith(
      expect.objectContaining({ filter: 'week' })
    )
  })

  it('usersData defaults to empty array when no data', async () => {
    const { getLeaderboardUsers, getLeaderboardPairs } = await import('@/api/leaderboard')

    vi.mocked(getLeaderboardUsers).mockResolvedValue({
      filter: 'total',
      data: [],
      generatedAt: new Date().toISOString(),
    })
    vi.mocked(getLeaderboardPairs).mockResolvedValue({
      filter: 'total',
      data: [],
      generatedAt: new Date().toISOString(),
    })

    const { pinia, queryClient } = createWrapper()

    let usersData: unknown[] = ['not-set']

    const { useLeaderboard } = await import('@/composables/useLeaderboard')

    const TestComponent = defineComponent({
      setup() {
        const lb = useLeaderboard()
        usersData = lb.usersData.value
        return {}
      },
      template: '<div></div>',
    })

    mount(TestComponent, {
      global: {
        plugins: [pinia, [VueQueryPlugin, { queryClient }]],
      },
    })

    // Before data arrives, should be []
    expect(Array.isArray(usersData)).toBe(true)
  })

  it('activeFilter defaults to "total"', async () => {
    const { getLeaderboardUsers, getLeaderboardPairs } = await import('@/api/leaderboard')
    vi.mocked(getLeaderboardUsers).mockResolvedValue({ filter: 'total', data: [], generatedAt: '' })
    vi.mocked(getLeaderboardPairs).mockResolvedValue({ filter: 'total', data: [], generatedAt: '' })

    const { pinia, queryClient } = createWrapper()
    let activeFilter: unknown

    const { useLeaderboard } = await import('@/composables/useLeaderboard')

    const TestComponent = defineComponent({
      setup() {
        const lb = useLeaderboard()
        activeFilter = lb.activeFilter.value
        return {}
      },
      template: '<div></div>',
    })

    mount(TestComponent, {
      global: { plugins: [pinia, [VueQueryPlugin, { queryClient }]] },
    })

    expect(activeFilter).toBe('total')
  })
})
