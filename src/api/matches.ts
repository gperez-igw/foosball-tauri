/**
 * Matches API module — no business logic, only HTTP calls + type mapping
 * Reference: docs/api.yaml §/matches
 */
import apiClient from './client'
import type {
  MatchDetail,
  MatchSummary,
  MatchType,
  PaginationMeta,
} from './types'

export interface ListMatchesParams {
  status?: string
  matchType?: MatchType
  createdBy?: number
  cursor?: string
  limit?: number
}

export interface ListMatchesResponse {
  data: MatchSummary[]
  pagination: PaginationMeta
}

// ── GET /matches ──────────────────────────────────────────────────────────────
export async function listMatches(params: ListMatchesParams = {}): Promise<ListMatchesResponse> {
  const response = await apiClient.get<ListMatchesResponse>('/matches', { params })
  return response.data
}

// ── GET /matches/:id ──────────────────────────────────────────────────────────
export async function getMatch(matchId: number): Promise<MatchDetail> {
  const response = await apiClient.get<MatchDetail>(`/matches/${matchId}`)
  return response.data
}

// ── POST /matches ─────────────────────────────────────────────────────────────
export async function createMatch(matchType: MatchType): Promise<MatchDetail> {
  const response = await apiClient.post<MatchDetail>('/matches', { matchType })
  return response.data
}

// ── PATCH /matches/:id ────────────────────────────────────────────────────────
export async function updateMatch(
  matchId: number,
  payload: { scoreA?: number | null; scoreB?: number | null }
): Promise<MatchDetail> {
  const response = await apiClient.patch<MatchDetail>(`/matches/${matchId}`, payload)
  return response.data
}

// ── POST /matches/:id/players ─────────────────────────────────────────────────
export interface AddPlayersPayload {
  userId: number
  team: 'A' | 'B'
  slot: number
  position?: string | null
}

export async function addPlayers(
  matchId: number,
  players: AddPlayersPayload[]
): Promise<MatchDetail> {
  const response = await apiClient.post<MatchDetail>(`/matches/${matchId}/players`, { players })
  return response.data
}

// ── POST /matches/:id/result ──────────────────────────────────────────────────
export async function submitResult(
  matchId: number,
  scoreA: number,
  scoreB: number
): Promise<MatchDetail> {
  const response = await apiClient.post<MatchDetail>(`/matches/${matchId}/result`, {
    scoreA,
    scoreB,
  })
  return response.data
}
