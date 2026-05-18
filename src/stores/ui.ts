/**
 * UI Pinia store
 * Holds global UI flags: offline banner visibility
 * Reference: architecture.md §Offline Handling, ui-components.md §Pinia Stores
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUIStore = defineStore('ui', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  const isOffline = ref<boolean>(!window.navigator.onLine)

  // ── Actions ────────────────────────────────────────────────────────────────
  function setOffline(value: boolean): void {
    isOffline.value = value
  }

  return {
    isOffline,
    setOffline,
  }
})
