/**
 * useConfirmations composable
 * Queries confirmation status for a match; provides cancelConfirmation action
 * Reference: ui-components.md §useConfirmations.ts
 */
import { computed, toValue, type MaybeRef } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  getConfirmationStatus,
  cancelConfirmation as apiCancelConfirmation,
} from '@/api/confirmations'
import type { ConfirmationStatus } from '@/api/types'

export function useConfirmations(matchId: MaybeRef<number>) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: computed(() => ['confirmations', toValue(matchId)]),
    queryFn: () => getConfirmationStatus(toValue(matchId)),
    staleTime: 10_000, // 10s per architecture.md
    enabled: computed(() => {
      const id = toValue(matchId)
      return typeof id === 'number' && id > 0
    }),
  })

  const confirmationStatus = computed<ConfirmationStatus | undefined>(
    () => query.data.value
  )

  const cancelMutation = useMutation({
    mutationFn: () => apiCancelConfirmation(toValue(matchId)),
    onSuccess: () => {
      const id = toValue(matchId)
      queryClient.invalidateQueries({ queryKey: ['confirmations', id] })
      queryClient.invalidateQueries({ queryKey: ['match', id] })
    },
    retry: 0,
  })

  async function cancelConfirmation(): Promise<ConfirmationStatus> {
    return cancelMutation.mutateAsync()
  }

  return {
    confirmationStatus,
    isLoading: query.isPending,
    isError: query.isError,
    cancelConfirmation,
  }
}
