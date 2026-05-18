/**
 * useProfile composable
 * Fetches and updates current user profile
 * Reference: ui-components.md §useProfile.ts
 */
import { computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { getMyProfile, updateMyProfile } from '@/api/users'
import { useAuthStore } from '@/stores/auth'
import type { UserProfile } from '@/api/types'

export function useProfile() {
  const queryClient = useQueryClient()
  const authStore = useAuthStore()

  const query = useQuery({
    queryKey: ['profile'],
    queryFn: getMyProfile,
    staleTime: 5 * 60 * 1000, // 5 min per architecture.md
  })

  const profile = computed<UserProfile | undefined>(() => query.data.value)

  const updateMutation = useMutation({
    mutationFn: (displayName: string) => updateMyProfile(displayName),
    onSuccess: (updatedProfile) => {
      // Invalidate profile cache
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      // Also update auth store user.displayName for synchrony
      if (authStore.user) {
        authStore.setUser({ ...authStore.user, displayName: updatedProfile.displayName })
      }
    },
    retry: 0,
  })

  async function updateProfile(displayName: string): Promise<UserProfile> {
    return updateMutation.mutateAsync(displayName)
  }

  return {
    profile,
    isLoading: query.isPending,
    isUpdating: computed(() => updateMutation.isPending.value),
    updateProfile,
  }
}
