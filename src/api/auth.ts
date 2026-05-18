/**
 * Auth API module
 * Implements: Flusso B (cr-001) — code exchange + PKCE
 * Mock: VITE_AUTH_MOCK=true bypasses POST /connect/exchange (sprint-01)
 * Reference: architecture.md §Auth Flow, cr-001
 */
import apiClient from './client'
import type { TokenPair, UserProfile } from './types'

// ── Mock fixture (used when VITE_AUTH_MOCK=true) ──────────────────────────────
const MOCK_TOKEN_PAIR: TokenPair = {
  accessToken: 'mock-access-token-sprint-01',
  refreshToken: 'mock-refresh-token-sprint-01',
  expiresIn: 900,
}

// ── POST /connect/exchange (cr-001 — not yet in api.yaml) ─────────────────────
/**
 * Exchange an authorization code (from deep-link callback) for a TokenPair.
 * Uses VITE_AUTH_MOCK=true in .env.test to bypass the real endpoint.
 *
 * @param code - Authorization code from deep-link callback URL
 * @param codeVerifier - PKCE code verifier (in-memory only, NEVER persisted)
 */
export async function exchangeCode(code: string, codeVerifier: string): Promise<TokenPair> {
  // Sprint-01 mock: return fixture without HTTP call
  if (import.meta.env.VITE_AUTH_MOCK === 'true') {
    // Simulate async behavior
    await new Promise((resolve) => setTimeout(resolve, 50))
    return { ...MOCK_TOKEN_PAIR }
  }

  const response = await apiClient.post<TokenPair>('/connect/exchange', {
    code,
    codeVerifier,
  })
  return response.data
}

// ── POST /auth/refresh ────────────────────────────────────────────────────────
export async function refreshTokens(refreshToken: string): Promise<TokenPair> {
  const response = await apiClient.post<TokenPair>('/auth/refresh', {
    refreshToken,
  })
  return response.data
}

// ── POST /auth/logout ─────────────────────────────────────────────────────────
export async function logout(refreshToken: string): Promise<void> {
  await apiClient.post('/auth/logout', { refreshToken })
}

// ── GET /auth/me ──────────────────────────────────────────────────────────────
export async function getMe(): Promise<UserProfile> {
  const response = await apiClient.get<UserProfile>('/auth/me')
  return response.data
}
