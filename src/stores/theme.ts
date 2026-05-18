/**
 * Theme Pinia store
 * Manages dark/light/system mode preference
 * Persisted to tauri-plugin-store key 'theme'
 * Reference: architecture.md §Dark/Light Theme, ui-components.md §Pinia Stores
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'

export type ThemeMode = 'dark' | 'light' | 'system'

// Store key for tauri-plugin-store
const THEME_STORE_KEY = 'theme'

export const useThemeStore = defineStore('theme', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  const mode = ref<ThemeMode>('system')

  // ── Helpers ────────────────────────────────────────────────────────────────
  function applyThemeToDocument(themeMode: ThemeMode): void {
    const html = document.documentElement
    if (themeMode === 'dark') {
      html.classList.add('dark')
    } else if (themeMode === 'light') {
      html.classList.remove('dark')
    } else {
      // system: follow prefers-color-scheme
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        html.classList.add('dark')
      } else {
        html.classList.remove('dark')
      }
    }
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  /**
   * Set theme mode, persist to tauri-plugin-store, update document class.
   */
  async function setMode(newMode: ThemeMode): Promise<void> {
    mode.value = newMode
    applyThemeToDocument(newMode)

    try {
      const { load } = await import('@tauri-apps/plugin-store')
      const store = await load('settings.bin', { defaults: {}, autoSave: true })
      await store.set(THEME_STORE_KEY, newMode)
      await store.save()
    } catch {
      // Non-fatal: mode is still updated in-memory
    }
  }

  /**
   * Initialize theme from tauri-plugin-store on app startup.
   * Falls back to 'system' if no stored preference.
   */
  async function initTheme(): Promise<void> {
    try {
      const { load } = await import('@tauri-apps/plugin-store')
      const store = await load('settings.bin', { defaults: {}, autoSave: true })
      const stored = await store.get<ThemeMode>(THEME_STORE_KEY)
      if (stored && ['dark', 'light', 'system'].includes(stored)) {
        mode.value = stored
      } else {
        mode.value = 'system'
      }
    } catch {
      mode.value = 'system'
    }
    applyThemeToDocument(mode.value)
  }

  return {
    mode,
    setMode,
    initTheme,
  }
})
