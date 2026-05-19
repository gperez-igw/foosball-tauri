/**
 * e2e: Login flusso B (mock mode) → home
 * Spec: test-criteria.md §TEST-2, §AUTH-1 (e2e test)
 *
 * VITE_AUTH_MOCK=true causes:
 *   - openUrl() stub: no-op
 *   - auth-callback event stub: fires automatically after 150ms
 *   - exchangeCode(): returns mock TokenPair without HTTP call
 */
import { test, expect } from '@playwright/test'

// The mock /auth/me response — used after successful token exchange
const MOCK_USER = {
  id: 1,
  email: 'test@example.com',
  displayName: 'Test User',
  isAdmin: false,
}

test.describe('Login flow — mock mode', () => {
  test.beforeEach(async ({ page }) => {
    // Mock GET /auth/me — called after tokens are stored
    await page.route('**/auth/me', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_USER),
      })
    })

    // Mock GET /matches — home view loads this on mount
    await page.route('**/matches**', async (route) => {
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
  })

  test('login button shows loading state while authenticating', async ({ page }) => {
    // Delay the /auth/me response so we have time to observe the loading state
    await page.route('**/auth/me', async (route) => {
      // Override with a slow response so the loading state is observable
      await new Promise((resolve) => setTimeout(resolve, 600))
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_USER),
      })
    })

    // Navigate to login page
    await page.goto('/#/login')
    await expect(page).toHaveURL(/login/)

    // The login button should be visible with "Accedi con Microsoft" text
    const loginButton = page.getByRole('button', { name: /Accedi con Microsoft/i })
    await expect(loginButton).toBeVisible()
    await expect(loginButton).not.toBeDisabled()

    // Click — button enters loading state immediately
    // Note: mock auth-callback fires after 150ms, but /auth/me is delayed by 600ms
    await loginButton.click()

    // Loading text should be visible (button text changes to "Accesso in corso…")
    const loadingText = page.getByText('Accesso in corso…')
    await expect(loadingText).toBeVisible({ timeout: 3_000 })

    // aria-busy should be true on a button with this aria label OR the loading text button
    const loadingBtn = page.getByRole('button', { name: /Accesso in corso/i })
    await expect(loadingBtn).toHaveAttribute('aria-busy', 'true', { timeout: 3_000 })
  })

  test('after mock callback fires, app navigates to home (/)', async ({ page }) => {
    await page.goto('/#/login')
    await expect(page).toHaveURL(/login/)

    const loginButton = page.getByRole('button', { name: /Accedi con Microsoft/i })
    await loginButton.click()

    // Mock callback fires after 150ms, exchange + /auth/me completes, router.push('/')
    // Wait for navigation away from /login
    await page.waitForURL((url) => !url.hash.includes('login'), { timeout: 10_000 })

    // Should be at home route (hash = #/ or #)
    const hash = new URL(page.url()).hash
    expect(hash === '#/' || hash === '#' || hash === '').toBeTruthy()
  })

  test('home view is rendered after successful login', async ({ page }) => {
    await page.goto('/#/login')

    const loginButton = page.getByRole('button', { name: /Accedi con Microsoft/i })
    await loginButton.click()

    // Wait for navigation to home (URL no longer contains "login")
    await page.waitForURL((url) => !url.hash.includes('login'), { timeout: 10_000 })

    // The bottom nav is inside AppLayout (not lazy-loaded), so it should be visible
    // immediately after the route transition. At 390px mobile viewport, lg:hidden = visible.
    const bottomNav = page.getByRole('navigation', { name: 'Navigazione principale' })
    await expect(bottomNav).toBeVisible({ timeout: 10_000 })

    // Home tab in bottom nav should be active
    const homeTab = bottomNav.getByText('Home')
    await expect(homeTab).toBeVisible()
  })
})
