/**
 * useAuth composable
 * Implements: Auth Flusso B (cr-001) — PKCE + deep-link + code exchange
 * Reference: architecture.md §Auth Flow, ui-components.md §useAuth.ts
 * PKCE: codeVerifier stored in module-level memory ONLY (never persisted)
 */
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { exchangeCode, logout as apiLogout } from '@/api/auth'
import { storeTokens, clearStoredTokens, getStoredRefreshToken } from '@/api/client'
import { getErrorMessage } from '@/api/types'

// ── Module-level PKCE state (in-memory only, NOT persisted) ──────────────────
// Survives for the duration of one login attempt; GC'd after exchange or error
let _pendingCodeVerifier: string | null = null

// ── PKCE helpers ──────────────────────────────────────────────────────────────

/**
 * Generate a PKCE code verifier: 43–128 random base64url chars
 * Uses crypto.getRandomValues (Web Crypto API — available in Tauri WebView)
 */
function generateCodeVerifier(): string {
  const array = new Uint8Array(96) // 96 bytes → 128 base64url chars
  crypto.getRandomValues(array)
  return base64urlEncode(array).slice(0, 128)
}

/**
 * Derive the code challenge: base64url(SHA-256(ASCII(codeVerifier)))
 */
async function generateCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(verifier)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return base64urlEncode(new Uint8Array(digest))
}

function base64urlEncode(buffer: Uint8Array): string {
  const base64 = btoa(String.fromCharCode(...buffer))
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

// ── useAuth composable ────────────────────────────────────────────────────────
export function useAuth() {
  const isLoggingIn = ref(false)
  const loginError = ref<string | null>(null)
  const router = useRouter()
  const authStore = useAuthStore()

  /**
   * Login — Flusso B:
   * 1. Generate PKCE pair
   * 2. Open system browser → /auth/login?code_challenge=...
   * 3. Wait for 'auth-callback' Tauri event
   * 4. Exchange code via POST /connect/exchange
   * 5. Store tokens, hydrate store, navigate to /
   */
  async function login(): Promise<void> {
    isLoggingIn.value = true
    loginError.value = null

    try {
      // Step 1: Generate PKCE pair
      const codeVerifier = generateCodeVerifier()
      const codeChallenge = await generateCodeChallenge(codeVerifier)
      // Store verifier in memory only — NEVER in tauri-plugin-store
      _pendingCodeVerifier = codeVerifier

      // Step 2: Open system browser
      const loginUrl = `${import.meta.env.VITE_API_BASE_URL ?? ''}/auth/login?code_challenge=${codeChallenge}&code_challenge_method=S256`

      const { openUrl } = await import('@tauri-apps/plugin-opener')
      await openUrl(loginUrl)

      // Step 3: Listen for deep-link callback event from lib.rs
      const callbackUrl = await waitForAuthCallback()

      // Step 4: Extract code from callback URL
      const url = new URL(callbackUrl)
      const code = url.searchParams.get('code')

      if (!code) {
        throw new Error('INVALID_CALLBACK')
      }

      // Step 5: Exchange code for tokens
      const verifier = _pendingCodeVerifier
      _pendingCodeVerifier = null // discard immediately after use

      if (!verifier) {
        throw new Error('PKCE_VERIFIER_MISSING')
      }

      const tokens = await exchangeCode(code, verifier)

      // Step 6: Store tokens (tauri-plugin-store, encrypted)
      await storeTokens(tokens)

      // Step 7: Hydrate auth store via GET /auth/me
      await authStore.hydrate()

      // Step 8: Navigate to home
      await router.push('/')
    } catch (err) {
      _pendingCodeVerifier = null // always discard verifier on error

      const errorCode = err instanceof Error ? err.message : 'UNKNOWN'
      if (errorCode === 'INVALID_CALLBACK') {
        loginError.value = getErrorMessage('INVALID_CALLBACK')
      } else {
        loginError.value = 'Errore durante il login. Riprova.'
      }
      isLoggingIn.value = false
    }
    // Note: isLoggingIn remains true until navigation completes (in happy path)
    // so the button shows loading while the router transition plays out
  }

  /**
   * Logout:
   * 1. POST /auth/logout
   * 2. Clear tokens from tauri-plugin-store
   * 3. Reset Pinia auth store
   * 4. Navigate to /login
   */
  async function logout(): Promise<void> {
    try {
      const refreshToken = await getStoredRefreshToken()
      if (refreshToken) {
        await apiLogout(refreshToken)
      }
    } catch {
      // Ignore logout API errors — continue clearing local state
    } finally {
      await clearStoredTokens()
      authStore.clearUser()
      await router.push('/login')
    }
  }

  /**
   * refreshTokens — called by axios interceptor (not by UI directly)
   */
  async function refreshTokens(): Promise<void> {
    // The interceptor in client.ts handles the actual refresh logic
    // This method is exposed for testability
    const { storeTokens: store } = await import('@/api/client')
    const { refreshTokens: apiRefresh } = await import('@/api/auth')
    const refreshToken = await getStoredRefreshToken()
    if (!refreshToken) throw new Error('No refresh token')
    const tokens = await apiRefresh(refreshToken)
    await store(tokens)
  }

  return {
    isLoggingIn,
    loginError,
    login,
    logout,
    refreshTokens,
  }
}

// ── Internal helper: wait for 'auth-callback' Tauri event ────────────────────
async function waitForAuthCallback(): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let unlisten: (() => void) | null = null

    import('@tauri-apps/api/event')
      .then(({ listen }) => {
        listen<string>('auth-callback', (event) => {
          if (unlisten) unlisten()
          resolve(event.payload)
        }).then((fn) => {
          unlisten = fn
        }).catch(reject)
      })
      .catch(reject)
  })
}
