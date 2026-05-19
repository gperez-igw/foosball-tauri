<script setup lang="ts">
/**
 * Root App component
 * - Watches theme store → updates document.documentElement.classList
 * - Listens to OS prefers-color-scheme changes when mode='system'
 * - Mounts useNetwork → updates UIStore.isOffline on browser events
 * - Error boundary: catches uncaught render errors
 * Reference: architecture.md §Dark/Light Theme, §Error Handling
 */
import { ref, watch, onMounted, onUnmounted, onErrorCaptured } from 'vue'
import { storeToRefs } from 'pinia'
import { useThemeStore } from '@/stores/theme'
import { useNetwork } from '@/composables/useNetwork'

const themeStore = useThemeStore()
const { mode } = storeToRefs(themeStore)

// ── Online/offline detection ──────────────────────────────────────────────────
useNetwork()

// ── Theme: sync document class on mode changes ─────────────────────────────────
function applyTheme(m: 'dark' | 'light' | 'system') {
  const root = document.documentElement
  if (m === 'dark') {
    root.classList.add('dark')
  } else if (m === 'light') {
    root.classList.remove('dark')
  } else {
    // system: follow OS preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.classList.toggle('dark', prefersDark)
  }
}

watch(mode, (m) => applyTheme(m), { immediate: true })

// ── OS prefers-color-scheme listener with cleanup ──────────────────────────────
const mq = window.matchMedia('(prefers-color-scheme: dark)')
const onSystemColorSchemeChange = (e: MediaQueryListEvent) => {
  if (mode.value === 'system') {
    document.documentElement.classList.toggle('dark', e.matches)
  }
}
onMounted(() => mq.addEventListener('change', onSystemColorSchemeChange))
onUnmounted(() => mq.removeEventListener('change', onSystemColorSchemeChange))

// ── Error boundary ────────────────────────────────────────────────────────────
const hasRenderError = ref(false)
const renderErrorMessage = ref('')

onErrorCaptured((err, _instance, _info) => {
  hasRenderError.value = true
  renderErrorMessage.value = err instanceof Error ? err.message : String(err)
  if (import.meta.env.DEV) {
    console.error('[App] Uncaught render error:', err)
  }
  return false // stop propagation
})

function reloadApp(): void {
  window.location.reload()
}
</script>

<template>
  <!-- Error boundary: shown on uncaught render errors -->
  <div
    v-if="hasRenderError"
    class="min-h-screen flex flex-col items-center justify-center gap-6 px-6 bg-[var(--color-bg)] text-[var(--color-text-primary)]"
    role="alert"
  >
    <p class="font-heading text-2xl font-semibold text-center">
      Si è verificato un errore
    </p>
    <p class="text-[var(--color-text-secondary)] text-center text-sm">
      {{ renderErrorMessage }}
    </p>
    <button
      class="bg-teal-500 text-white rounded-lg px-6 min-h-[48px] font-body font-semibold hover:bg-teal-600 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
      @click="reloadApp"
    >
      Ricarica l'app
    </button>
  </div>

  <router-view v-else />
</template>
