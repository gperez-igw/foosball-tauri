/**
 * useMatches composable
 * List mode: infinite/paginated list of MatchSummary
 * Detail mode: single MatchDetail (when matchId provided)
 * Reference: ui-components.md §useMatches.ts, architecture.md §Performance
 */
import { computed, toValue, type MaybeRef } from 'vue'
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/vue-query'
import { listMatches, getMatch } from '@/api/matches'
import type { MatchSummary, MatchDetail } from '@/api/types'

export function useMatches(options?: { matchId?: MaybeRef<number> }) {
  const queryClient = useQueryClient()

  // ── Detail mode ─────────────────────────────────────────────────────────────
  if (options?.matchId !== undefined) {
    const matchId = options.matchId

    const query = useQuery({
      queryKey: computed(() => ['match', toValue(matchId)]),
      queryFn: () => getMatch(toValue(matchId) as number),
      staleTime: 15_000, // 15s per architecture.md
      enabled: computed(() => {
        const id = toValue(matchId)
        return typeof id === 'number' && id > 0
      }),
    })

    const match = computed<MatchDetail | undefined>(() => query.data.value)

    return {
      match,
      isLoading: query.isPending,
      isError: query.isError,
      refetch: query.refetch,
      // List mode props (unused in detail mode, typed for compatibility)
      data: computed(() => null),
      flatMatches: computed<MatchSummary[]>(() => []),
      isFetchingNextPage: computed(() => false),
      hasNextPage: computed(() => false),
      fetchNextPage: () => {},
    }
  }

  // ── List mode (infinite / cursor pagination) ──────────────────────────────
  const infiniteQuery = useInfiniteQuery({
    queryKey: ['matches'],
    queryFn: ({ pageParam }) =>
      listMatches({ cursor: pageParam as string | undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasMore ? (lastPage.pagination.nextCursor ?? undefined) : undefined,
    staleTime: 30_000, // 30s per architecture.md
  })

  const flatMatches = computed<MatchSummary[]>(() =>
    infiniteQuery.data.value?.pages.flatMap((p) => p.data) ?? []
  )

  function refetch() {
    infiniteQuery.refetch()
  }

  function invalidateMatchList() {
    queryClient.invalidateQueries({ queryKey: ['matches'] })
  }

  return {
    data: infiniteQuery.data,
    flatMatches,
    isLoading: infiniteQuery.isPending,
    isError: infiniteQuery.isError,
    isFetchingNextPage: infiniteQuery.isFetchingNextPage,
    hasNextPage: infiniteQuery.hasNextPage,
    fetchNextPage: infiniteQuery.fetchNextPage,
    refetch,
    invalidateMatchList,
    // Detail mode props (unused in list mode)
    match: computed<MatchDetail | undefined>(() => undefined),
  }
}
