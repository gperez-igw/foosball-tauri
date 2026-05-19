/**
 * useUsers composable
 * Known gap: docs/api.yaml has no GET /users or user search endpoint.
 * Workaround: derive user list from match detail data in the query cache.
 * Flagged in architecture.md §Known Gap — User Search Endpoint.
 * Reference: ui-components.md §useUsers.ts
 */
import { computed, toValue, type MaybeRef } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import type { UserProfile } from '@/api/types'

export function useUsers(options: { query: MaybeRef<string>; limit?: number }) {
  const queryClient = useQueryClient()

  // Try to get users from individual match detail caches
  // Workaround: no GET /users endpoint in api.yaml
  const query = useQuery({
    queryKey: computed(() => ['users', 'search', toValue(options.query)]),
    queryFn: async (): Promise<UserProfile[]> => {
      const users: Map<number, UserProfile> = new Map()

      // Scan all 'match' queries in the cache for player data
      const allQueries = queryClient.getQueryCache().getAll()
      for (const q of allQueries) {
        if (
          Array.isArray(q.queryKey) &&
          q.queryKey[0] === 'match' &&
          q.state.data
        ) {
          const matchData = q.state.data as {
            players?: Array<{ userId: number; displayName?: string; email?: string }>
          }
          if (matchData.players) {
            for (const player of matchData.players) {
              if (player.userId && !users.has(player.userId)) {
                // Best-effort: build UserProfile from available MatchPlayer fields.
                // displayName may be absent (API gap — no GET /users endpoint).
                // Falls back to a human-readable placeholder when missing.
                users.set(player.userId, {
                  id: player.userId,
                  displayName: player.displayName ?? `Giocatore ${player.userId}`,
                  email: player.email ?? '',
                  isAdmin: false,
                  createdAt: '',
                })
              }
            }
          }
        }
      }

      return Array.from(users.values())
    },
    staleTime: 10_000, // 10s per architecture.md
    retry: 0,
  })

  const searchTerm = computed(() => toValue(options.query).toLowerCase().trim())

  const data = computed<UserProfile[]>(() => {
    const all = query.data.value ?? []
    if (!searchTerm.value) return all
    return all.filter(
      (u) =>
        u.displayName.toLowerCase().includes(searchTerm.value) ||
        u.email.toLowerCase().includes(searchTerm.value)
    )
  })

  return {
    data,
    isLoading: query.isPending,
  }
}
