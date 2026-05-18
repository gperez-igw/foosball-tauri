/**
 * Auth store unit tests
 * Covers: AUTH-2 (JWT Secure Storage) from test-criteria.md
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { getMockStore } from '../setup'

// Mock the API modules
vi.mock('@/api/auth', () => ({
  getMe: vi.fn(),
}))
vi.mock('@/api/client', () => ({
  getStoredAccessToken: vi.fn(),
  getStoredRefreshToken: vi.fn(),
  storeTokens: vi.fn(),
  clearStoredTokens: vi.fn(),
}))

describe('useAuthStore', () => {
  beforeEach(async () => {
    setActivePinia(createPinia())
    getMockStore().reset()
    vi.clearAllMocks()
  })

  it('Test 1 — Store hydration: sets isAuthenticated when token + /auth/me succeeds', async () => {
    const { getStoredAccessToken } = await import('@/api/client')
    const { getMe } = await import('@/api/auth')

    vi.mocked(getStoredAccessToken).mockResolvedValue('valid-access-token')
    vi.mocked(getMe).mockResolvedValue({
      id: 1,
      email: 'mario.rossi@company.com',
      displayName: 'Mario Rossi',
      isAdmin: false,
      createdAt: '2026-01-01T00:00:00.000Z',
    })

    const { useAuthStore } = await import('@/stores/auth')
    const store = useAuthStore()
    await store.hydrate()

    expect(store.isAuthenticated).toBe(true)
    expect(store.user?.email).toBe('mario.rossi@company.com')
  })

  it('Test 2 — Empty store: isAuthenticated=false when no token', async () => {
    const { getStoredAccessToken } = await import('@/api/client')
    vi.mocked(getStoredAccessToken).mockResolvedValue(null)

    const { useAuthStore } = await import('@/stores/auth')
    const store = useAuthStore()
    await store.hydrate()

    expect(store.isAuthenticated).toBe(false)
    expect(store.user).toBeNull()
  })

  it('Test 3 — isAdmin sourced from API', async () => {
    const { getStoredAccessToken } = await import('@/api/client')
    const { getMe } = await import('@/api/auth')

    vi.mocked(getStoredAccessToken).mockResolvedValue('valid-access-token')
    vi.mocked(getMe).mockResolvedValue({
      id: 2,
      email: 'admin@company.com',
      displayName: 'Admin User',
      isAdmin: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    })

    const { useAuthStore } = await import('@/stores/auth')
    const store = useAuthStore()
    await store.hydrate()

    expect(store.isAdmin).toBe(true)
  })

  it('Test 4 — Tokens never in localStorage', async () => {
    // localStorage should have no token keys at any point
    const tokenKeys = Object.keys(window.localStorage).filter(
      (k) => k.includes('token') || k.includes('access') || k.includes('refresh')
    )
    expect(tokenKeys).toHaveLength(0)

    // After any operation, localStorage still clean
    const { getStoredAccessToken } = await import('@/api/client')
    vi.mocked(getStoredAccessToken).mockResolvedValue(null)
    const { useAuthStore } = await import('@/stores/auth')
    const store = useAuthStore()
    await store.hydrate()

    const tokenKeysAfter = Object.keys(window.localStorage).filter(
      (k) => k.includes('token') || k.includes('access') || k.includes('refresh')
    )
    expect(tokenKeysAfter).toHaveLength(0)
  })

  it('clearUser resets state', async () => {
    const { getStoredAccessToken } = await import('@/api/client')
    const { getMe } = await import('@/api/auth')

    vi.mocked(getStoredAccessToken).mockResolvedValue('token')
    vi.mocked(getMe).mockResolvedValue({
      id: 1,
      email: 'test@test.com',
      displayName: 'Test',
      isAdmin: false,
      createdAt: '2026-01-01T00:00:00.000Z',
    })

    const { useAuthStore } = await import('@/stores/auth')
    const store = useAuthStore()
    await store.hydrate()
    expect(store.isAuthenticated).toBe(true)

    store.clearUser()
    expect(store.isAuthenticated).toBe(false)
    expect(store.user).toBeNull()
    expect(store.isAdmin).toBe(false)
  })

  it('hydrate: error on getMe sets user to null', async () => {
    const { getStoredAccessToken } = await import('@/api/client')
    const { getMe } = await import('@/api/auth')

    vi.mocked(getStoredAccessToken).mockResolvedValue('expired-token')
    vi.mocked(getMe).mockRejectedValue(new Error('401 Unauthorized'))

    const { useAuthStore } = await import('@/stores/auth')
    const store = useAuthStore()
    await store.hydrate()

    expect(store.isAuthenticated).toBe(false)
    expect(store.user).toBeNull()
  })
})
