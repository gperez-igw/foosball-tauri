/**
 * Admin API module
 * Reference: docs/api.yaml §/admin
 */
import apiClient from './client'
import type { MatchDetail, AuditLogEntry } from './types'

export interface AdminOverrideResponse {
  match: MatchDetail
  auditLog: AuditLogEntry
}

// ── PATCH /admin/matches/:id/result ──────────────────────────────────────────
export async function adminOverrideResult(
  matchId: number,
  scoreA: number,
  scoreB: number,
  reason?: string
): Promise<AdminOverrideResponse> {
  const response = await apiClient.patch<AdminOverrideResponse>(
    `/admin/matches/${matchId}/result`,
    { scoreA, scoreB, reason }
  )
  return response.data
}

// ── DELETE /admin/matches/:id ─────────────────────────────────────────────────
export async function adminDeleteMatch(matchId: number): Promise<void> {
  await apiClient.delete(`/admin/matches/${matchId}`)
}

// ── GET /admin/matches/:id/audit ──────────────────────────────────────────────
export async function getMatchAuditLog(matchId: number): Promise<AuditLogEntry[]> {
  const response = await apiClient.get<{ data: AuditLogEntry[] }>(
    `/admin/matches/${matchId}/audit`
  )
  return response.data.data
}
