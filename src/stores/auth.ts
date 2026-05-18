/**
 * Auth Pinia store
 * Holds: user identity, isAuthenticated, isAdmin (sourced from /auth/me)
 * Does NOT hold tokens — tokens live in tauri-plugin-store (auth.bin)
 * Reference: architecture.md §Auth Pinia Store, ui-components.md §Pinia Stores
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserProfile } from '@/api/types'

export const useAuthStore = defineStore('auth', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  const user = ref<UserProfile | null>(null)
  const isAuthenticated = computed(() => user.value !== null)
  const isAdmin = computed(() => user.value?.isAdmin === true)

  // ── Actions ────────────────────────────────────────────────────────────────
  function setUser(profile: UserProfile): void {
    user.value = profile
  }

  function clearUser(): void {
    user.value = null
  }

  /**
   * Hydrate the auth store from the API.
   * Called once from main.ts before router is mounted.
   * If no token stored (or /auth/me returns 401): sets user=null.
   * isAdmin is read from the API response — never derived locally.
   * Per architecture.md: edge case tauri-plugin-store read failure → unauthenticated.
   */
  async function hydrate(): Promise<void> {
    try {
      // Check if we have an access token before making the request
      const { getStoredAccessToken } = await import('@/api/client')
      const token = await getStoredAccessToken()
      if (!token) {
        clearUser()
        return
      }

      const { getMe } = await import('@/api/auth')
      const profile = await getMe()
      setUser(profile)
    } catch {
      // Any error (401, network, store read failure) → unauthenticated
      clearUser()
    }
  }

  return {
    user,
    isAuthenticated,
    isAdmin,
    setUser,
    clearUser,
    hydrate,
  }
})
