# API Reference

This document describes the REST API endpoints consumed by the Foosball Aziendale frontend. The full machine-readable spec is in `docs/api.yaml` (OpenAPI 3.0.3).

---

## Overview

**Base URL**: configured via `VITE_API_BASE_URL` environment variable (e.g. `https://api.example.com/api/v1`)

**Authentication**: Bearer JWT. All endpoints require `Authorization: Bearer <accessToken>` unless marked **Public**. Tokens are issued by the foosball-api auth service after Azure SSO login.

**Token lifetime**: Access token 15 minutes; refresh token 24 hours (single-use rotation).

**Error format** (all error responses):
```json
{
  "error": {
    "code": "MATCH_ALREADY_CONFIRMED",
    "message": "Cannot modify a confirmed match",
    "details": { "matchId": 42, "status": "confirmed" }
  }
}
```

---

## Auth

### GET /auth/login
**Public** — Initiates Azure SSO login. Redirects to Azure AD authorization endpoint. Rate limited: 10 req/min per IP.

The frontend opens this URL in the system browser via `tauri-plugin-opener`. After Azure authentication, Azure redirects back to the foosball-api callback, which then deep-links back to the app at `foosball://auth/callback`.

**Response**: `302 Redirect` to Azure AD login page.

---

### GET /connect
**Public** — Azure SSO OAuth2 callback. Called by Azure AD after user authentication. Validates the OIDC token, upserts user in the database, issues a JWT + refresh token pair.

> **Note**: The frontend uses `VITE_AUTH_MOCK=true` in development to bypass this flow. In production (Flusso B), the frontend calls `POST /connect/exchange` (CR-001) instead of relying on a redirect.

| Parameter | In | Required | Description |
|-----------|----|----------|-------------|
| `code` | query | Yes | Authorization code from Azure AD |
| `state` | query | Yes | CSRF state parameter |
| `session_state` | query | No | Azure session state |

**Response 200**:
```json
{
  "accessToken": "eyJhbGci...",
  "refreshToken": "dGhpcyBpcyBh...",
  "expiresIn": 900
}
```

**Response 400**: `INVALID_CALLBACK` — Missing or invalid authorization code.

---

### POST /connect/exchange
**Public — CR-001 (not yet implemented in foosball-api)**

This endpoint is required for the mobile PKCE auth flow (Flusso B) but is not currently present in `docs/api.yaml`. It must be implemented by the foosball-api team before production mobile auth works.

**Expected request**:
```json
{
  "code": "<authorization_code>",
  "codeVerifier": "<pkce_code_verifier>"
}
```

**Expected response 200**: `TokenPair` (same schema as `/connect` above).

**Expected errors**: `400` (invalid code/verifier), `401` (code expired or already used).

The frontend uses `VITE_AUTH_MOCK=true` to mock this endpoint during sprint-01.

---

### POST /auth/refresh
**Public** — Exchanges a refresh token for a new access token + refresh token pair. The submitted refresh token is immediately invalidated (single-use). Rate limited: 10 req/min per IP.

**Request body**:
```json
{ "refreshToken": "dGhpcyBpcyBh..." }
```

**Response 200**: `TokenPair`

**Response 401**: `INVALID_REFRESH_TOKEN`

---

### POST /auth/logout
**Auth required** — Invalidates the refresh token. The access token remains valid until its 15-minute expiry (stateless JWT); the client must discard it locally.

**Request body**:
```json
{ "refreshToken": "dGhpcyBpcyBh..." }
```

**Response 204**: No content.

---

### GET /auth/me
**Auth required** — Returns the authenticated user's profile including `isAdmin` flag. Called by the frontend on app startup to hydrate the Pinia auth store.

**Response 200**:
```json
{
  "id": 1,
  "email": "mario.rossi@company.com",
  "displayName": "Mario Rossi",
  "isAdmin": false,
  "createdAt": "2026-05-01T09:00:00.000Z"
}
```

---

## Users

### GET /users/me
**Auth required** — Returns the authenticated user's own profile.

**Response 200**: `UserProfile` (same schema as `/auth/me`).

---

### PATCH /users/me
**Auth required** — Updates the authenticated user's `displayName`. `email` and `isAdmin` are read-only.

**Request body**:
```json
{ "displayName": "Mario R." }
```

| Field | Type | Constraints |
|-------|------|-------------|
| `displayName` | string | 1–255 characters |

**Response 200**: Updated `UserProfile`.

**Response 400**: `VALIDATION_ERROR`

---

### GET /users
**Not implemented in foosball-api (GAP-1)**

The user search endpoint required by `PlayerPicker` does not exist in the current backend. The frontend works around this by scanning the TanStack Query cache for player data from previously fetched matches. Adding this endpoint to the backend will enable full real-time player search.

---

## Matches

### POST /matches
**Auth required** — Creates a new match in `draft` status. The creator is set to the authenticated user. Players can be added after creation.

**Request body**:
```json
{ "matchType": "2v2" }
```

| Field | Type | Values | Default |
|-------|------|--------|---------|
| `matchType` | string | `1v1`, `2v2`, `4v4` | `2v2` |

**Response 201**: `MatchDetail` with `status: draft` and empty `players[]`.

---

### GET /matches
**Auth required** — Returns a cursor-paginated list of matches ordered by `createdAt DESC`.

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by match status |
| `matchType` | string | Filter by match format |
| `createdBy` | integer | Filter by creator user ID |
| `cursor` | string | Opaque cursor from previous page's `nextCursor` |
| `limit` | integer | 1–100, default 20 |

**Response 200**:
```json
{
  "data": [ /* MatchSummary[] */ ],
  "pagination": {
    "limit": 20,
    "hasMore": true,
    "nextCursor": "eyJjcmVh..."
  }
}
```

---

### GET /matches/{matchId}
**Auth required** — Returns match detail including player list.

**Response 200**: `MatchDetail`

**Response 404**: `MATCH_NOT_FOUND`

---

### PATCH /matches/{matchId}
**Auth required, creator only** — Updates `scoreA` and/or `scoreB`. Blocked when status is `awaiting_confirmation` or `confirmed`.

**Request body**:
```json
{ "scoreA": 6, "scoreB": 3 }
```

**Response 200**: Updated `MatchDetail`.

**Response 403**: `FORBIDDEN_NOT_CREATOR`

**Response 409**: `MATCH_LOCKED` — Match is in confirmation phase or confirmed.

---

### DELETE /matches/{matchId}
**Auth required, admin only** — Hard-deletes a match. Cascades to players and confirmations. For confirmed matches an audit log entry is written before deletion.

**Response 204**: No content.

**Response 403**: `FORBIDDEN_ADMIN_REQUIRED`

---

### POST /matches/{matchId}/players
**Auth required, creator only** — Adds one or more players to the match. Idempotent per `(matchId, userId, team, slot)`.

**Request body**:
```json
{
  "players": [
    { "userId": 1, "team": "A", "slot": 1 },
    { "userId": 2, "team": "A", "slot": 2 },
    { "userId": 3, "team": "B", "slot": 1 },
    { "userId": 4, "team": "B", "slot": 2 }
  ]
}
```

| Field | Type | Constraints |
|-------|------|-------------|
| `userId` | integer | > 0, must exist |
| `team` | string | `A` or `B` |
| `slot` | integer | 1–4 |
| `position` | string | optional, max 64 chars |

Capacity limits: `1v1`=2 players, `2v2`=4, `4v4`=8. No duplicate slot per team.

**Response 200**: Updated `MatchDetail`.

**Response 400**: `SLOT_CONFLICT` or `CAPACITY_EXCEEDED`

**Response 409**: Match not in `draft` or `playing` status.

---

### POST /matches/{matchId}/result
**Auth required, creator only** — Submits scores and transitions the match to `awaiting_confirmation`. All required player slots must be filled.

**Request body**:
```json
{ "scoreA": 5, "scoreB": 3 }
```

**Response 200**: Updated `MatchDetail` with `status: awaiting_confirmation`.

**Response 400**: `INSUFFICIENT_PLAYERS`

**Response 409**: Match already in confirmation or confirmed.

---

## Confirmations

### GET /matches/{matchId}/confirmations
**Auth required** — Returns current quorum progress. Available to any authenticated user, not only match players.

**Response 200**:
```json
{
  "matchId": 42,
  "totalPlayers": 4,
  "confirmedCount": 2,
  "quorumRequired": 3,
  "quorumReached": false,
  "confirmations": [
    { "userId": 1, "confirmedAt": "2026-05-15T12:05:00.000Z" },
    { "userId": 3, "confirmedAt": "2026-05-15T12:06:00.000Z" }
  ]
}
```

`quorumRequired` = `floor(totalPlayers / 2) + 1`

**Response 409**: `MATCH_NOT_AWAITING_CONFIRMATION`

---

### POST /matches/{matchId}/confirmations
**Auth required, players only** — Records the calling user's confirmation vote. Idempotent. When `confirmedCount` reaches `quorumRequired`, the match status becomes `confirmed`.

**Response 200**: Updated `ConfirmationStatus`. If quorum reached, `quorumReached: true`.

**Response 403**: `NOT_A_PLAYER`

**Response 409**: Match not in `awaiting_confirmation` status.

---

### POST /matches/{matchId}/confirmations/cancel
**Auth required, creator only** — Cancels the confirmation phase. Deletes all confirmation votes and reverts match status from `awaiting_confirmation` to `playing`. Not allowed once the match is `confirmed`.

**Response 200**: `ConfirmationStatus` with `confirmedCount: 0`.

**Response 403**: `FORBIDDEN_NOT_CREATOR`

**Response 409**: `MATCH_ALREADY_CONFIRMED`

---

## Leaderboard

### GET /leaderboard/users
**Auth required** — Returns users ranked by win count for the given time period. Redis-cached (TTL: 300s for week/month; 3600s for year/total).

| Parameter | Type | Values | Default |
|-----------|------|--------|---------|
| `filter` | string | `week`, `month`, `year`, `total` | `total` |
| `limit` | integer | 1–100 | 20 |

**Response 200**:
```json
{
  "filter": "week",
  "generatedAt": "2026-05-15T12:00:00.000Z",
  "data": [
    { "rank": 1, "userId": 3, "displayName": "Mario Rossi", "wins": 7 },
    { "rank": 2, "userId": 5, "displayName": "Luca Bianchi", "wins": 5 }
  ]
}
```

Response header `X-Cache`: `HIT`, `MISS`, or `BYPASS`.

> **Note**: The `LeaderboardUserEntry` schema provides only `wins`. Fields `gamesPlayed` and `winRate` are not available from this endpoint. The frontend displays `--` as a placeholder until the backend adds these fields.

---

### GET /leaderboard/pairs
**Auth required** — Returns 2-player pairs ranked by win count. Pairs are identified by co-players on the same winning team. Pair identity is order-independent: `(min(userA, userB), max(userA, userB))`.

Same `filter` and `limit` parameters as `/leaderboard/users`.

**Response 200**:
```json
{
  "filter": "month",
  "generatedAt": "2026-05-15T12:00:00.000Z",
  "data": [
    {
      "rank": 1,
      "userA": { "userId": 3, "displayName": "Mario Rossi" },
      "userB": { "userId": 5, "displayName": "Luca Bianchi" },
      "wins": 5
    }
  ]
}
```

---

## Admin

All admin endpoints require `isAdmin: true` in the JWT. Returns `403 FORBIDDEN_ADMIN_REQUIRED` otherwise.

### PATCH /admin/matches/{matchId}/result
**Auth required, admin only** — Overrides the score of a confirmed match. Writes an audit log entry before applying the change. The match remains in `confirmed` status after the override.

**Request body**:
```json
{
  "scoreA": 6,
  "scoreB": 3,
  "reason": "Score entry error confirmed by both teams"
}
```

| Field | Type | Constraints |
|-------|------|-------------|
| `scoreA` | integer | 0–255, required |
| `scoreB` | integer | 0–255, required |
| `reason` | string | optional, max 1000 chars |

**Response 200**:
```json
{
  "match": { /* MatchDetail */ },
  "auditLog": {
    "id": 1,
    "actorId": 2,
    "action": "result_override",
    "entityType": "match",
    "entityId": 42,
    "beforeData": { "scoreA": 5, "scoreB": 3 },
    "afterData": { "scoreA": 6, "scoreB": 3 },
    "reason": "Score entry error confirmed by both teams",
    "createdAt": "2026-05-15T13:00:00.000Z"
  }
}
```

**Response 409**: `MATCH_NOT_CONFIRMED` — Override only applies to confirmed matches.

**Response 500**: `AUDIT_LOG_WRITE_FAILED` — Operation rolled back.

---

### DELETE /admin/matches/{matchId}
**Auth required, admin only** — Hard-deletes any match regardless of status. For confirmed matches, an audit log entry is written before deletion.

**Response 204**: No content.

---

### GET /admin/matches/{matchId}/audit
**Auth required, admin only** — Returns the full audit log for a match, ordered by `createdAt ASC`.

**Response 200**:
```json
{ "data": [ /* AuditLogEntry[] */ ] }
```

---

## Health

### GET /health
**Public** — Returns 200 if the API is reachable.

**Response 200**:
```json
{ "status": "ok", "timestamp": "2026-05-15T12:00:00.000Z" }
```
