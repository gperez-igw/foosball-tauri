# Security Stack Reference — Tauri v2 + Vue 3 + JWT Auth

Stack: Tauri v2 mobile + Azure SSO (MSAL) + internal JWT (15 min) + Refresh Token (24h)

---

## Token Storage — Tauri Secure Storage

### CORRECT — use @tauri-apps/plugin-store or platform keychain
```ts
// Use tauri-plugin-store (encrypted, persistent) for tokens
import { Store } from '@tauri-apps/plugin-store'
const store = await Store.load('auth.bin', { autoSave: true })
await store.set('accessToken', token)
await store.set('refreshToken', refreshToken)
const accessToken = await store.get<string>('accessToken')
```

### AVOID — do NOT store tokens in localStorage or sessionStorage
Tauri WebView exposes localStorage to the WebView context.
On mobile, use tauri-plugin-store (encrypted file store) or tauri-plugin-keychain.
```ts
// BAD:
localStorage.setItem('accessToken', token)
// GOOD: use tauri-plugin-store
```

### AVOID — do NOT store tokens in Pinia without persistence
Pinia state is in-memory only. Tokens must survive app restart.
```ts
// BAD: storing tokens only in reactive Pinia state
// GOOD: store in tauri-plugin-store; hydrate Pinia on app init
```

---

## JWT Handling

### Access token expiry: 15 minutes
- Do NOT cache JWT expiry time from the token payload for redirect logic
- Let the 401 response from the API trigger refresh (interceptor approach)
- Access token is single-use stateless — just discard client-side on logout

### Refresh token: single-use rotation
- After a successful refresh: immediately store NEW accessToken + refreshToken
- Old refresh token is invalidated server-side after use
- If refresh returns 401: clear all tokens and redirect to /login

### Token refresh interceptor pattern
```ts
// In api/client.ts — axios interceptor
let isRefreshing = false
let refreshQueue: Array<(token: string) => void> = []

instance.interceptors.response.use(null, async (error) => {
  if (error.response?.status !== 401) return Promise.reject(error)
  if (isRefreshing) {
    return new Promise(resolve => refreshQueue.push(resolve))
      .then(token => retry(error.config, token))
  }
  isRefreshing = true
  try {
    const newTokens = await refreshTokens()
    refreshQueue.forEach(cb => cb(newTokens.accessToken))
    refreshQueue = []
    return retry(error.config, newTokens.accessToken)
  } catch {
    clearAuth()    // clear tokens, redirect /login
    return Promise.reject(error)
  } finally { isRefreshing = false }
})
```

---

## Tauri v2 Capability Security

### AVOID — do NOT use `shell:execute` or `fs:read-all` in capabilities
Grant only the minimum capability needed.
```json
// BAD: "permissions": ["shell:allow-execute", "fs:read-all"]
// GOOD: "permissions": ["core:default", "store:allow-get", "store:allow-set"]
```

### CORRECT — capabilities for this project
```json
{
  "identifier": "mobile-default",
  "permissions": [
    "core:default",
    "store:allow-get",
    "store:allow-set",
    "store:allow-delete",
    "store:allow-load"
  ]
}
```

---

## Azure SSO Flow (Mobile)

### CORRECT — use system browser / ASWebAuthenticationSession
On mobile, Azure SSO must open in the system browser, not a WebView.
Tauri v2: use `tauri-plugin-shell` to open the login URL and handle the deep link callback.
```ts
// 1. Open /auth/login URL in system browser
await open('https://api.example.com/auth/login')
// 2. Handle deep-link callback: app://auth/callback?code=...
// 3. Exchange code via POST /connect (handled server-side redirect)
```

### AVOID — do NOT render Azure login page inside a WebView
Microsoft blocks WebView-based auth for MSAL (security policy).

---

## Input Validation on Frontend

### Required for all user inputs before API calls:
- `displayName`: trim whitespace, length 1–255 (matches API `maxLength: 255`)
- `scoreA/scoreB`: integer 0–20 (UI limit; API allows 0–255 but reasonable UX cap)
- Player slots: validate userId is a number before submit
- Match type: must be one of `["1v1", "2v2", "4v4"]`

### AVOID — do NOT rely on server validation alone for UX
Always validate client-side first (inline error display), then server-side errors
are shown as toast messages. Never show raw API error codes to users.

---

## XSS Prevention

### AVOID — never use v-html
```vue
<!-- BAD: <div v-html="userContent" /> -->
<!-- GOOD: {{ userContent }}  (Vue auto-escapes text interpolation) -->
```
Display names and match-related strings come from the API and must be displayed
using text interpolation only, never v-html.

---

## OWASP Mobile Top 10 Relevance

| Risk | Mitigation |
|------|-----------|
| M1 Improper Credential Usage | Tokens in tauri-plugin-store (encrypted), not localStorage |
| M2 Inadequate Supply Chain Security | Pin dependency versions in package.json |
| M3 Insecure Auth/Authorization | 401 interceptor clears tokens; admin routes guarded in router |
| M5 Insecure Communication | HTTPS only; Tauri CSP configured; no self-signed certs in prod |
| M7 Insufficient Input/Output Validation | Client-side validation + server error toast (never raw codes) |
