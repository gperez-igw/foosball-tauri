/**
 * useAdmin composable
 * Admin-only operations: override result, delete match, audit log
 * Admin match list: staleTime 0 (always fresh per architecture.md)
 * Reference: ui-components.md §useAdmin.ts
 */
import { computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { listMatches } from '@/api/matches'
import {
  adminOverrideResult,
  adminDeleteMatch,
  getMatchAuditLog,
} from '@/api/admin'
import type { MatchSummary, MatchDetail, AuditLogEntry } from '@/api/types'

export function useAdmin() {
  const queryClient = useQueryClient()

  // ── Admin match list — staleTime 0 (always fresh) ─────────────────────────
  // Query key aligned with the regular match list key per architecture.md:
  // uses ['matches'] prefix so cache invalidation in overrideMutation.onSuccess
  // hits both admin and regular list views. Filter segment distinguishes admin view.
  const matchesQuery = useQuery({
    queryKey: ['matches', { status: 'all' }],
    queryFn: () => listMatches({ limit: 50 }),
    staleTime: 0, // always refetch for admin per architecture.md
  })

  const matches = computed<MatchSummary[]>(
    () => matchesQuery.data.value?.data ?? []
  )

  // ── Override result ────────────────────────────────────────────────────────
  const overrideMutation = useMutation({
    mutationFn: ({
      matchId,
      scoreA,
      scoreB,
      reason,
    }: {
      matchId: number
      scoreA: number
      scoreB: number
      reason?: string
    }) => adminOverrideResult(matchId, scoreA, scoreB, reason),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['match', vars.matchId] })
      queryClient.invalidateQueries({ queryKey: ['matches'] })
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] })
    },
    retry: 0,
  })

  async function overrideResult(
    matchId: number,
    scoreA: number,
    scoreB: number,
    reason?: string
  ): Promise<{ match: MatchDetail; auditLog: AuditLogEntry }> {
    return overrideMutation.mutateAsync({ matchId, scoreA, scoreB, reason })
  }

  // ── Delete match ───────────────────────────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: (matchId: number) => adminDeleteMatch(matchId),
    onSuccess: (_, matchId) => {
      queryClient.removeQueries({ queryKey: ['match', matchId] })
      queryClient.invalidateQueries({ queryKey: ['matches'] })
    },
    retry: 0,
  })

  async function deleteMatch(matchId: number): Promise<void> {
    return deleteMutation.mutateAsync(matchId)
  }

  // ── Audit log ──────────────────────────────────────────────────────────────
  async function getAuditLog(matchId: number): Promise<AuditLogEntry[]> {
    return getMatchAuditLog(matchId)
  }

  return {
    matches,
    isLoading: matchesQuery.isPending,
    isOverriding: computed(() => overrideMutation.isPending.value),
    isDeleting: computed(() => deleteMutation.isPending.value),
    overrideResult,
    deleteMatch,
    getAuditLog,
  }
}
