import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright e2e configuration
 * Uses a dedicated Vite config that replaces Tauri APIs with browser stubs.
 * Runs in mock-auth mode (VITE_AUTH_MOCK=true from .env.test).
 * Mobile viewport: 390x844 (iPhone 14 portrait — matches Tauri window config).
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  retries: 0,
  workers: 1,

  use: {
    baseURL: 'http://localhost:4173',
    // Mobile viewport matching Tauri window (tauri.conf.json: 390x844)
    viewport: { width: 390, height: 844 },
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    trace: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        // Use Chromium without a device preset to keep the 390x844 mobile viewport
        // defined above. Desktop Chrome preset overrides viewport to 1280x720
        // which would hide the BottomNav (lg:hidden breakpoint at 1024px).
        browserName: 'chromium',
      },
    },
  ],

  webServer: {
    command: 'npx vite --config vite.config.e2e.ts --mode test',
    port: 4173,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      VITE_AUTH_MOCK: 'true',
      VITE_API_BASE_URL: 'http://localhost:3099/api/v1',
    },
  },
})
