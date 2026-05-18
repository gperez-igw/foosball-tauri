/**
 * Global test setup
 * Mocks: @tauri-apps/plugin-store, @tauri-apps/api/event, @tauri-apps/plugin-opener
 * These Tauri APIs are not available in jsdom — must be mocked globally
 */
import { vi } from 'vitest'
import { config } from '@vue/test-utils'

// ── Mock @tauri-apps/plugin-store ─────────────────────────────────────────────
const mockStoreData: Record<string, unknown> = {}
const mockStoreInstance = {
  get: vi.fn(async (key: string) => mockStoreData[key] ?? null),
  set: vi.fn(async (key: string, value: unknown) => {
    mockStoreData[key] = value
  }),
  delete: vi.fn(async (key: string) => {
    delete mockStoreData[key]
  }),
  save: vi.fn(async () => {}),
  clear: vi.fn(async () => {
    Object.keys(mockStoreData).forEach((k) => delete mockStoreData[k])
  }),
}

vi.mock('@tauri-apps/plugin-store', () => ({
  load: vi.fn(async () => mockStoreInstance),
}))

// ── Mock @tauri-apps/api/event ────────────────────────────────────────────────
vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn(async (_event: string, _handler: unknown) => {
    // Returns unlisten function
    return vi.fn()
  }),
  emit: vi.fn(async () => {}),
}))

// ── Mock @tauri-apps/api/core ─────────────────────────────────────────────────
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn(async () => {}),
}))

// ── Mock @tauri-apps/plugin-opener ────────────────────────────────────────────
vi.mock('@tauri-apps/plugin-opener', () => ({
  openUrl: vi.fn(async () => {}),
  openPath: vi.fn(async () => {}),
}))

// ── Mock @tauri-apps/plugin-deep-link ────────────────────────────────────────
vi.mock('@tauri-apps/plugin-deep-link', () => ({
  onOpenUrl: vi.fn(async () => vi.fn()),
}))

// ── Global test helpers ───────────────────────────────────────────────────────

/**
 * Helper to access the mock store instance in tests
 */
export function getMockStore() {
  return {
    instance: mockStoreInstance,
    data: mockStoreData,
    reset() {
      Object.keys(mockStoreData).forEach((k) => delete mockStoreData[k])
      vi.clearAllMocks()
    },
    setToken(key: string, value: string) {
      mockStoreData[key] = value
    },
  }
}

// ── Vue Test Utils global config ──────────────────────────────────────────────
config.global.stubs = {}
