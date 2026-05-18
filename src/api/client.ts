/**
 * Axios instance with 401 interceptor and token refresh queue
 * References: architecture.md §API Client Layer, security-stack.md §Token refresh interceptor
 */
import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import { ApiError, type TokenPair } from './types'

// ── Axios instance ─────────────────────────────────────────────────────────────
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ── Token refresh state ────────────────────────────────────────────────────────
// Shared mutable state for the interceptor — module-level (not reactive Pinia)
let isRefreshing = false
let refreshQueue: Array<(token: string) => void> = []

// ── Helpers ────────────────────────────────────────────────────────────────────

/**
 * Get the current access token from tauri-plugin-store.
 * Returns null if no token stored (user not authenticated).
 */
export async function getStoredAccessToken(): Promise<string | null> {
  try {
    const { load } = await import('@tauri-apps/plugin-store')
    const store = await load('auth.bin', { defaults: {}, autoSave: true })
    return await store.get<string>('accessToken') ?? null
  } catch {
    return null
  }
}

/**
 * Get the current refresh token from tauri-plugin-store.
 */
export async function getStoredRefreshToken(): Promise<string | null> {
  try {
    const { load } = await import('@tauri-apps/plugin-store')
    const store = await load('auth.bin', { defaults: {}, autoSave: true })
    return await store.get<string>('refreshToken') ?? null
  } catch {
    return null
  }
}

/**
 * Persist both tokens to tauri-plugin-store (auth.bin).
 * Per security-stack.md: NEVER use localStorage.
 */
export async function storeTokens(tokens: TokenPair): Promise<void> {
  const { load } = await import('@tauri-apps/plugin-store')
  const store = await load('auth.bin', { defaults: {}, autoSave: true })
  await store.set('accessToken', tokens.accessToken)
  await store.set('refreshToken', tokens.refreshToken)
  await store.save()
}

/**
 * Clear all auth tokens from tauri-plugin-store.
 */
export async function clearStoredTokens(): Promise<void> {
  try {
    const { load } = await import('@tauri-apps/plugin-store')
    const store = await load('auth.bin', { defaults: {}, autoSave: true })
    await store.delete('accessToken')
    await store.delete('refreshToken')
    await store.save()
  } catch {
    // Ignore errors on clear (e.g. store file not found)
  }
}

/**
 * Call POST /auth/refresh with the stored refresh token.
 * Returns new TokenPair on success.
 * Throws ApiError on failure.
 */
async function refreshTokensApi(): Promise<TokenPair> {
  const refreshToken = await getStoredRefreshToken()
  if (!refreshToken) {
    throw new ApiError('NO_REFRESH_TOKEN', 'No refresh token available', 401)
  }
  const response = await axios.post<TokenPair>(
    `${import.meta.env.VITE_API_BASE_URL ?? ''}/auth/refresh`,
    { refreshToken },
    { headers: { 'Content-Type': 'application/json' } }
  )
  return response.data
}

/**
 * Clear tokens and redirect to /login.
 * Imported lazily to avoid circular dependency with router.
 */
async function clearAuthAndRedirect(): Promise<void> {
  await clearStoredTokens()

  // Import router lazily to avoid circular dependency
  const { useAuthStore } = await import('@/stores/auth')
  const authStore = useAuthStore()
  authStore.clearUser()

  const { default: router } = await import('@/router')
  await router.push('/login')
}

// ── Request interceptor — attach Bearer token ──────────────────────────────────
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getStoredAccessToken()
    if (token) {
      config.headers = config.headers ?? {}
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor — 401 → refresh → retry ──────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean }

    // Only intercept 401 errors that haven't already been retried
    if (error.response?.status !== 401 || originalRequest._retry) {
      // Normalize the error to ApiError
      if (error.response?.data?.error) {
        const { code, message, details } = error.response.data.error
        return Promise.reject(new ApiError(code, message, error.response.status, details))
      }
      if (!error.response) {
        // Network error
        return Promise.reject(new ApiError('NETWORK_ERROR', 'Connessione assente. Riprova quando sei online.', 0))
      }
      return Promise.reject(error)
    }

    // If already refreshing: queue this request behind the single refresh
    if (isRefreshing) {
      return new Promise<unknown>((resolve) => {
        refreshQueue.push((newToken: string) => {
          if (originalRequest.headers) {
            originalRequest.headers['Authorization'] = `Bearer ${newToken}`
          } else {
            originalRequest.headers = { Authorization: `Bearer ${newToken}` }
          }
          originalRequest._retry = true
          resolve(apiClient(originalRequest))
        })
      })
    }

    // Start refresh
    isRefreshing = true
    originalRequest._retry = true

    try {
      const newTokens = await refreshTokensApi()
      await storeTokens(newTokens)

      // Notify queued requests
      refreshQueue.forEach((cb) => cb(newTokens.accessToken))
      refreshQueue = []

      // Retry the original request
      if (originalRequest.headers) {
        originalRequest.headers['Authorization'] = `Bearer ${newTokens.accessToken}`
      } else {
        originalRequest.headers = { Authorization: `Bearer ${newTokens.accessToken}` }
      }
      return apiClient(originalRequest)
    } catch {
      // Refresh failed — log out user
      refreshQueue = []
      await clearAuthAndRedirect()
      return Promise.reject(new ApiError('SESSION_EXPIRED', 'Sessione scaduta. Accedi di nuovo.', 401))
    } finally {
      isRefreshing = false
    }
  }
)

export default apiClient
