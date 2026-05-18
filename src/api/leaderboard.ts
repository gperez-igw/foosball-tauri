/**
 * Leaderboard API module
 * Reference: docs/api.yaml §/leaderboard
 */
import apiClient from './client'
import type { LeaderboardUserEntry, LeaderboardPairEntry, TimeFilter } from './types'

export interface LeaderboardUsersResponse {
  filter: TimeFilter
  data: LeaderboardUserEntry[]
  generatedAt: string
}

export interface LeaderboardPairsResponse {
  filter: TimeFilter
  data: LeaderboardPairEntry[]
  generatedAt: string
}

// ── GET /leaderboard/users ────────────────────────────────────────────────────
export async function getLeaderboardUsers(params: {
  filter?: TimeFilter
  limit?: number
}): Promise<LeaderboardUsersResponse> {
  const response = await apiClient.get<LeaderboardUsersResponse>('/leaderboard/users', { params })
  return response.data
}

// ── GET /leaderboard/pairs ────────────────────────────────────────────────────
export async function getLeaderboardPairs(params: {
  filter?: TimeFilter
  limit?: number
}): Promise<LeaderboardPairsResponse> {
  const response = await apiClient.get<LeaderboardPairsResponse>('/leaderboard/pairs', { params })
  return response.data
}
