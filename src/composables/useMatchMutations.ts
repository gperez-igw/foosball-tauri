/**
 * useMatchMutations composable
 * All match write operations: create, add players, update, submit result, confirm
 * Reference: ui-components.md §useMatchMutations.ts
 */
import { computed } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  createMatch as apiCreateMatch,
  addPlayers as apiAddPlayers,
  updateMatch as apiUpdateMatch,
  submitResult as apiSubmitResult,
} from '@/api/matches'
import { confirmResult as apiConfirmResult } from '@/api/confirmations'
import type { MatchDetail, MatchType, MatchPlayer, ConfirmationStatus } from '@/api/types'

export function useMatchMutations() {
  const queryClient = useQueryClient()

  // ── Create match ───────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (matchType: MatchType) => apiCreateMatch(matchType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] })
    },
    retry: 0,
  })

  async function createMatch(matchType: MatchType): Promise<MatchDetail> {
    return createMutation.mutateAsync(matchType)
  }

  // ── Add players ────────────────────────────────────────────────────────────
  const addPlayersMutation = useMutation({
    mutationFn: ({ matchId, players }: { matchId: number; players: MatchPlayer[] }) =>
      apiAddPlayers(matchId, players),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['match', vars.matchId] })
    },
    retry: 0,
  })

  async function addPlayers(matchId: number, players: MatchPlayer[]): Promise<MatchDetail> {
    return addPlayersMutation.mutateAsync({ matchId, players })
  }

  // ── Update match (score patch) ─────────────────────────────────────────────
  const updateMutation = useMutation({
    mutationFn: ({
      matchId,
      payload,
    }: {
      matchId: number
      payload: { scoreA?: number | null; scoreB?: number | null }
    }) => apiUpdateMatch(matchId, payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['match', vars.matchId] })
    },
    retry: 0,
  })

  async function updateMatch(
    matchId: number,
    payload: { scoreA?: number; scoreB?: number }
  ): Promise<MatchDetail> {
    return updateMutation.mutateAsync({ matchId, payload })
  }

  // ── Submit result ──────────────────────────────────────────────────────────
  const submitResultMutation = useMutation({
    mutationFn: ({
      matchId,
      scoreA,
      scoreB,
    }: {
      matchId: number
      scoreA: number
      scoreB: number
    }) => apiSubmitResult(matchId, scoreA, scoreB),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['match', vars.matchId] })
      queryClient.invalidateQueries({ queryKey: ['matches'] })
    },
    retry: 0,
  })

  async function submitResult(
    matchId: number,
    scoreA: number,
    scoreB: number
  ): Promise<MatchDetail> {
    return submitResultMutation.mutateAsync({ matchId, scoreA, scoreB })
  }

  // ── Confirm match ──────────────────────────────────────────────────────────
  const confirmMutation = useMutation({
    mutationFn: (matchId: number) => apiConfirmResult(matchId),
    onSuccess: (_, matchId) => {
      queryClient.invalidateQueries({ queryKey: ['match', matchId] })
      queryClient.invalidateQueries({ queryKey: ['confirmations', matchId] })
    },
    retry: 0,
  })

  async function confirmMatch(matchId: number): Promise<ConfirmationStatus> {
    return confirmMutation.mutateAsync(matchId)
  }

  return {
    // Loading states
    isCreating: computed(() => createMutation.isPending.value),
    isAddingPlayers: computed(() => addPlayersMutation.isPending.value),
    isUpdating: computed(() => updateMutation.isPending.value),
    isSubmittingResult: computed(() => submitResultMutation.isPending.value),
    isConfirming: computed(() => confirmMutation.isPending.value),
    // Methods
    createMatch,
    addPlayers,
    updateMatch,
    submitResult,
    confirmMatch,
  }
}
