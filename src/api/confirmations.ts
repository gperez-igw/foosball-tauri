/**
 * Confirmations API module
 * Reference: docs/api.yaml §/matches/{matchId}/confirmations
 */
import apiClient from './client'
import type { ConfirmationStatus } from './types'

// ── GET /matches/:id/confirmations ────────────────────────────────────────────
export async function getConfirmationStatus(matchId: number): Promise<ConfirmationStatus> {
  const response = await apiClient.get<ConfirmationStatus>(`/matches/${matchId}/confirmations`)
  return response.data
}

// ── POST /matches/:id/confirmations ──────────────────────────────────────────
export async function confirmResult(matchId: number): Promise<ConfirmationStatus> {
  const response = await apiClient.post<ConfirmationStatus>(`/matches/${matchId}/confirmations`)
  return response.data
}

// ── POST /matches/:id/confirmations/cancel ────────────────────────────────────
export async function cancelConfirmation(matchId: number): Promise<ConfirmationStatus> {
  const response = await apiClient.post<ConfirmationStatus>(
    `/matches/${matchId}/confirmations/cancel`
  )
  return response.data
}
