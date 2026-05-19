/**
 * Vite config for e2e tests (Playwright)
 * Replaces Tauri APIs with browser-compatible stubs so the app
 * runs in Chromium without the Tauri runtime.
 */
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

/**
 * Vite plugin: injects a small script into index.html that exposes the Vue Query
 * client on window.__e2e_query_client after app bootstrap.
 * Used by Playwright tests to seed the TanStack Query cache without page.goto().
 */
function e2eQueryClientPlugin(): Plugin {
  return {
    name: 'e2e-query-client-expose',
    transformIndexHtml(html) {
      return html.replace(
        '<head>',
        `<head>
  <script>
    // E2E helper: patch window after Vue app mounts to expose the QueryClient
    // This lets Playwright seed the TanStack Query cache via page.evaluate()
    window.__e2e_seed_query_cache = function(queryKey, data) {
      if (window.__e2e_query_client) {
        window.__e2e_query_client.setQueryData(queryKey, data)
      }
    }
  </script>`,
      )
    },
  }
}

export default defineConfig({
  plugins: [vue(), e2eQueryClientPlugin()],

  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      // Tauri API stubs — replace with browser-compatible versions
      '@tauri-apps/plugin-store': resolve(__dirname, './tests/e2e-mocks/tauri-plugin-store.ts'),
      '@tauri-apps/plugin-opener': resolve(__dirname, './tests/e2e-mocks/tauri-plugin-opener.ts'),
      '@tauri-apps/api/event': resolve(__dirname, './tests/e2e-mocks/tauri-api-event.ts'),
      '@tauri-apps/api/core': resolve(__dirname, './tests/e2e-mocks/tauri-api-core.ts'),
      '@tauri-apps/plugin-deep-link': resolve(__dirname, './tests/e2e-mocks/tauri-plugin-deep-link.ts'),
    },
  },

  clearScreen: false,

  server: {
    port: 4173,
    strictPort: true,
  },
})
