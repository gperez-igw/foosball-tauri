/**
 * Theme store unit tests
 * Covers: SETUP-2 from test-criteria.md
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { getMockStore } from '../setup'

// Mock window.matchMedia
const mockMatchMedia = vi.fn((query: string) => ({
  matches: query.includes('dark'),
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}))

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: mockMatchMedia,
})

describe('useThemeStore', () => {
  beforeEach(async () => {
    setActivePinia(createPinia())
    getMockStore().reset()
    vi.clearAllMocks()
    // Reset document.documentElement class
    document.documentElement.className = ''
  })

  it('Test 1 — initTheme with system mode + OS prefers dark → adds "dark" class', async () => {
    // OS prefers dark (matchMedia returns matches=true for dark)
    mockMatchMedia.mockReturnValue({
      matches: true,
      media: '(prefers-color-scheme: dark)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })

    const { useThemeStore } = await import('@/stores/theme')
    const store = useThemeStore()
    // No stored preference → defaults to 'system'
    await store.initTheme()

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('Test 2 — setMode("light") removes "dark" class', async () => {
    document.documentElement.classList.add('dark')

    const { useThemeStore } = await import('@/stores/theme')
    const store = useThemeStore()
    await store.setMode('light')

    expect(store.mode).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('Test 3 — setMode("dark") writes to tauri-plugin-store', async () => {
    const { load } = await import('@tauri-apps/plugin-store')

    const { useThemeStore } = await import('@/stores/theme')
    const store = useThemeStore()
    await store.setMode('dark')

    expect(load).toHaveBeenCalledWith('settings.bin', expect.objectContaining({ autoSave: true }))
    const mockStoreInst = getMockStore().instance
    expect(mockStoreInst.set).toHaveBeenCalledWith('theme', 'dark')
  })

  it('Test 4 — initTheme reads stored "light" → mode is "light", no dark class', async () => {
    // Pre-populate store with 'light'
    getMockStore().instance.get.mockResolvedValueOnce('light')

    const { useThemeStore } = await import('@/stores/theme')
    const store = useThemeStore()
    await store.initTheme()

    expect(store.mode).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('setMode("dark") adds "dark" class to document', async () => {
    const { useThemeStore } = await import('@/stores/theme')
    const store = useThemeStore()
    await store.setMode('dark')

    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('defaults to "system" when store read fails', async () => {
    getMockStore().instance.get.mockRejectedValueOnce(new Error('store error'))

    const { useThemeStore } = await import('@/stores/theme')
    const store = useThemeStore()
    await store.initTheme()

    expect(store.mode).toBe('system')
  })
})
