/**
 * useLeaderboard composable
 * Fetches user and pair leaderboards with time filter
 * gamesPlayed/winRate: NOT provided by API → null (decision-005, architecture.md)
 * Reference: ui-components.md §useLeaderboard.ts
 */
import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { getLeaderboardUsers, getLeaderboardPairs } from '@/api/leaderboard'
import type { LeaderboardUserEntry, LeaderboardPairEntry, TimeFilter } from '@/api/types'

export function useLeaderboard() {
  const activeFilter = ref<TimeFilter>('total')

  // ── Users leaderboard ──────────────────────────────────────────────────────
  const usersQuery = useQuery({
    queryKey: computed(() => ['leaderboard', 'users', activeFilter.value]),
    queryFn: () =>
      getLeaderboardUsers({ filter: activeFilter.value, limit: 20 }),
    staleTime: 5 * 60 * 1000, // 5 min per architecture.md
  })

  // ── Pairs leaderboard ──────────────────────────────────────────────────────
  const pairsQuery = useQuery({
    queryKey: computed(() => ['leaderboard', 'pairs', activeFilter.value]),
    queryFn: () =>
      getLeaderboardPairs({ filter: activeFilter.value, limit: 20 }),
    staleTime: 5 * 60 * 1000,
  })

  // ── Derived data — gamesPlayed/winRate always null (decision-005) ──────────
  const usersData = computed<LeaderboardUserEntry[]>(
    () => usersQuery.data.value?.data ?? []
  )

  const pairsData = computed<LeaderboardPairEntry[]>(
    () => pairsQuery.data.value?.data ?? []
  )

  function refetch(): void {
    usersQuery.refetch()
    pairsQuery.refetch()
  }

  function setFilter(filter: TimeFilter): void {
    activeFilter.value = filter
  }

  function setTab(_tab: 'users' | 'pairs'): void {
    // Tab state managed in the view component; this is a no-op hook
  }

  return {
    activeFilter,
    usersData,
    pairsData,
    isLoadingUsers: usersQuery.isPending,
    isLoadingPairs: pairsQuery.isPending,
    refetch,
    setFilter,
    setTab,
    // Expose raw query objects for advanced use (e.g., isRefetching)
    usersQuery,
    pairsQuery,
  }
}
