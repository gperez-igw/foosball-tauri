/**
 * Users API module
 * Reference: docs/api.yaml §/users
 * Known gap: no GET /users list endpoint in the API spec.
 * useUsers composable derives user list from match history as workaround.
 */
import apiClient from './client'
import type { UserProfile } from './types'

// ── GET /users/me (= GET /auth/me alias, prefer /auth/me) ────────────────────
export async function getMyProfile(): Promise<UserProfile> {
  const response = await apiClient.get<UserProfile>('/users/me')
  return response.data
}

// ── PATCH /users/me ───────────────────────────────────────────────────────────
export async function updateMyProfile(displayName: string): Promise<UserProfile> {
  const response = await apiClient.patch<UserProfile>('/users/me', { displayName })
  return response.data
}
