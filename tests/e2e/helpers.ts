/**
 * Shared e2e test helpers
 */
import type { Page } from '@playwright/test'

export const MOCK_USER = {
  id: 1,
  email: 'test@example.com',
  displayName: 'Test User',
  isAdmin: false,
}

/**
 * Mock all standard API routes needed across tests.
 * Call after page is created, before page.goto().
 */
export async function mockStandardApiRoutes(page: Page): Promise<void> {
  // Auth — /auth/me returns mock user
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_USER),
    })
  })

  // Matches list (home view)
  await page.route('**/matches', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], meta: { nextCursor: null } }),
      })
    } else {
      await route.continue()
    }
  })
}

/**
 * Perform the mock login flow.
 * This goes through the real app login path with VITE_AUTH_MOCK=true:
 *   1. Navigate to /#/login
 *   2. Click "Accedi con Microsoft"
 *   3. Mock auth-callback stub fires automatically (~150ms)
 *   4. exchangeCode() returns mock tokens (VITE_AUTH_MOCK=true)
 *   5. GET /auth/me is called and mocked
 *   6. Router navigates to /#/
 *
 * Call this in test.beforeEach for tests that need authenticated state.
 */
export async function loginAsMockUser(page: Page): Promise<void> {
  await page.goto('/#/login')

  // Click the login button
  await page.getByRole('button', { name: /Accedi con Microsoft/i }).click()

  // Wait for navigation to home (auth-callback fires, tokens stored, hydrate completes)
  await page.waitForURL((url) => !url.hash.includes('login'), { timeout: 15_000 })

  // Wait for the page to be fully rendered (lazy async component loads)
  // Check for either the home content or the bottom nav
  await page.waitForSelector('[role="navigation"][aria-label="Navigazione principale"]', {
    state: 'visible',
    timeout: 15_000,
  })
}
