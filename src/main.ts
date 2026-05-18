/**
 * App bootstrap
 * Registers: Pinia, vue-query, vue-router, PrimeVue (unstyled + PT)
 * Theme + auth hydrated before app mount
 * Reference: architecture.md §PrimeVue Configuration
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import Tooltip from 'primevue/tooltip'

import App from './App.vue'
import router from './router'
import { ptConfig } from './primevue-pt'
import './style.css'

async function bootstrap() {
  const app = createApp(App)

  // ── Pinia ───────────────────────────────────────────────────────────────────
  const pinia = createPinia()
  app.use(pinia)

  // ── TanStack Vue Query ──────────────────────────────────────────────────────
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: 3,
        refetchOnWindowFocus: false,
        networkMode: 'online',
      },
      mutations: {
        retry: 0, // per architecture.md: mutations don't auto-retry
        networkMode: 'online',
      },
    },
  })
  app.use(VueQueryPlugin, { queryClient })

  // ── PrimeVue (unstyled + pass-through) ─────────────────────────────────────
  app.use(PrimeVue, {
    unstyled: true,
    pt: ptConfig,
  })
  app.use(ToastService)
  app.directive('tooltip', Tooltip)

  // ── Router ──────────────────────────────────────────────────────────────────
  app.use(router)

  // ── Pre-mount initialization ────────────────────────────────────────────────
  // 1. Init theme (reads from tauri-plugin-store, applies .dark class to <html>)
  const { useThemeStore } = await import('./stores/theme')
  const themeStore = useThemeStore()
  await themeStore.initTheme()

  // 2. Hydrate auth store (reads access token → GET /auth/me if token found)
  // Router guards read from auth store synchronously after this point
  const { useAuthStore } = await import('./stores/auth')
  const authStore = useAuthStore()
  await authStore.hydrate()

  app.mount('#app')
}

bootstrap().catch(console.error)
