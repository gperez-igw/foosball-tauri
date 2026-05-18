/**
 * TypeScript types derived from docs/api.yaml schemas (READ-ONLY source of truth).
 * One-to-one mapping with OpenAPI component schemas.
 * Owned by: frontend-api
 */

// ── Pagination ────────────────────────────────────────────────────────────────
export interface PaginationMeta {
  limit: number
  hasMore: boolean
  nextCursor: string | null
}

// ── Auth / User ───────────────────────────────────────────────────────────────
export interface TokenPair {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface UserProfile {
  id: number
  email: string
  displayName: string
  isAdmin: boolean
  createdAt: string
}

// ── Match ─────────────────────────────────────────────────────────────────────
export type MatchType = '1v1' | '2v2' | '4v4'

export type MatchStatus =
  | 'draft'
  | 'playing'
  | 'awaiting_confirmation'
  | 'confirmed'
  | 'cancelled'

export interface MatchPlayer {
  userId: number
  team: 'A' | 'B'
  slot: number
  position?: string | null
}

export interface MatchSummary {
  id: number
  matchType: MatchType
  status: MatchStatus
  scoreA: number | null
  scoreB: number | null
  createdBy: number | null
  createdAt: string
  confirmedAt: string | null
}

export interface MatchDetail extends MatchSummary {
  players: MatchPlayer[]
}

// ── Confirmations ─────────────────────────────────────────────────────────────
export interface ConfirmationEntry {
  userId: number
  confirmedAt: string
}

export interface ConfirmationStatus {
  matchId: number
  totalPlayers: number
  confirmedCount: number
  quorumRequired: number
  quorumReached: boolean
  confirmations: ConfirmationEntry[]
}

// ── Leaderboard ───────────────────────────────────────────────────────────────
export type TimeFilter = 'week' | 'month' | 'year' | 'total'

export interface LeaderboardUserEntry {
  rank: number
  userId: number
  displayName: string
  wins: number
  // gamesPlayed and winRate are NOT provided by the API (decision-005 / architecture.md)
  // Nullable: component shows '--' placeholder when null
  gamesPlayed?: number | null
  winRate?: number | null
}

export interface LeaderboardPairEntry {
  rank: number
  userA: {
    userId: number
    displayName: string
  }
  userB: {
    userId: number
    displayName: string
  }
  wins: number
  gamesPlayed?: number | null
  winRate?: number | null
}

// ── Audit log ─────────────────────────────────────────────────────────────────
export interface AuditLogEntry {
  id: number
  actorId: number | null
  action: string
  entityType: string
  entityId: number
  beforeData: Record<string, unknown>
  afterData: Record<string, unknown>
  reason: string | null
  createdAt: string
}

// ── Error response ────────────────────────────────────────────────────────────
export interface ErrorResponse {
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}

// ── ApiError class ────────────────────────────────────────────────────────────
export class ApiError extends Error {
  public readonly code: string
  public readonly status: number
  public readonly details?: Record<string, unknown>

  constructor(
    code: string,
    message: string,
    status: number,
    details?: Record<string, unknown>
  ) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
  }
}

// ── Error code → Italian user message mapping ─────────────────────────────────
// Per architecture.md: never show raw error.code to users
export const ERROR_MESSAGES: Record<string, string> = {
  MATCH_ALREADY_CONFIRMED:        'Partita già confermata. Non puoi modificarla.',
  INSUFFICIENT_PLAYERS:           'Aggiungi tutti i giocatori prima di procedere.',
  NOT_A_PLAYER:                   'Non sei un giocatore in questa partita.',
  MATCH_NOT_FOUND:                'Partita non trovata.',
  MATCH_LOCKED:                   'Questa partita non può essere modificata in questo stato.',
  FORBIDDEN_NOT_CREATOR:          'Solo il creatore della partita può eseguire questa azione.',
  FORBIDDEN_ADMIN_REQUIRED:       'Questa azione richiede privilegi di amministratore.',
  MATCH_NOT_CONFIRMED:            'Solo le partite confermate possono essere modificate da un admin.',
  SLOT_CONFLICT:                  'Questo slot è già occupato.',
  VALIDATION_ERROR:               'Dati non validi. Controlla i campi e riprova.',
  INVALID_REFRESH_TOKEN:          'Sessione scaduta. Accedi di nuovo.',
  AUDIT_LOG_WRITE_FAILED:         'Errore del server. Riprova tra poco.',
  RATE_LIMIT_EXCEEDED:            'Troppi tentativi. Riprova tra qualche minuto.',
  MATCH_NOT_AWAITING_CONFIRMATION:'La partita non è in attesa di conferma.',
  INVALID_CALLBACK:               'Callback non valido. Riprova.',
  DEFAULT:                        'Errore del server. Riprova tra poco.',
}

export function getErrorMessage(code: string): string {
  return ERROR_MESSAGES[code] ?? ERROR_MESSAGES['DEFAULT']
}
