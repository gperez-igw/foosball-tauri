/**
 * e2e: Create match — select format → add players → enter score → create
 * Spec: test-criteria.md §TEST-2, §MATCH-1 (e2e), §MATCH-3 (e2e)
 *
 * Covers:
 *  - MATCH-1: selecting 1v1 format shows teal selected border; "Continua" navigates to players
 *  - MATCH-3: entering score + creating match calls POST /matches and POST /matches/:id/result
 */
import { test, expect } from '@playwright/test'
import { loginAsMockUser, mockStandardApiRoutes, MOCK_USER } from './helpers'

const SEED_MATCH_WITH_PLAYER = {
  id: 9999,
  matchType: '2v2' as const,
  status: 'draft' as const,
  scoreA: null,
  scoreB: null,
  createdBy: MOCK_USER.id,
  createdAt: '2026-05-19T10:00:00Z',
  players: [
    {
      userId: MOCK_USER.id,
      team: 'A',
      slot: 1,
      displayName: MOCK_USER.displayName,
      email: MOCK_USER.email,
    },
  ],
}

test.describe('Create match — MATCH-1: Format selector', () => {
  test.beforeEach(async ({ page }) => {
    await mockStandardApiRoutes(page)
    await loginAsMockUser(page)
  })

  test('tapping 1v1 tile sets aria-checked=true and shows teal border', async ({ page }) => {
    await page.goto('/#/matches/new')
    await expect(page).not.toHaveURL(/login/)

    const tile1v1 = page.getByRole('radio', { name: '1v1' })
    await expect(tile1v1).toBeVisible()

    // 2v2 is selected by default
    const tile2v2 = page.getByRole('radio', { name: '2v2' })
    await expect(tile2v2).toHaveAttribute('aria-checked', 'true')

    // Tap 1v1
    await tile1v1.click()

    // 1v1 is now selected
    await expect(tile1v1).toHaveAttribute('aria-checked', 'true')
    // 2v2 is no longer selected
    await expect(tile2v2).toHaveAttribute('aria-checked', 'false')
    // 1v1 tile should have teal border class
    await expect(tile1v1).toHaveClass(/border-teal-500/)
  })

  test('tapping "Continua" navigates to /matches/new/players?format=1v1', async ({ page }) => {
    await page.goto('/#/matches/new')
    await expect(page).not.toHaveURL(/login/)

    // Select 1v1
    await page.getByRole('radio', { name: '1v1' }).click()

    // Tap Continua
    await page.getByRole('button', { name: /Continua/i }).click()

    // Should navigate to players view with format=1v1 in URL
    await page.waitForURL((url) => url.hash.includes('players'), { timeout: 10_000 })
    expect(page.url()).toContain('format=1v1')
  })
})

test.describe('Create match — MATCH-3: Score entry and match creation', () => {
  test.beforeEach(async ({ page }) => {
    await mockStandardApiRoutes(page)

    // Mock the seed match detail — populates TanStack Query player cache for PlayerPicker
    await page.route('**/matches/9999', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(SEED_MATCH_WITH_PLAYER),
        })
      } else {
        await route.continue()
      }
    })

    // Mock GET /matches/9999/confirmations
    await page.route('**/matches/9999/confirmations', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          matchId: 9999,
          confirmedCount: 0,
          quorumRequired: 3,
          quorumReached: false,
          confirmations: [],
        }),
      })
    })

    // Mock POST /matches (create) — returns id 42
    await page.route('**/matches', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 42,
            matchType: '2v2',
            status: 'draft',
            scoreA: null,
            scoreB: null,
            createdBy: MOCK_USER.id,
            createdAt: '2026-05-19T10:00:00Z',
            players: [],
          }),
        })
      } else {
        await route.continue()
      }
    })

    // Mock POST /matches/42/players
    await page.route('**/matches/42/players', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 42,
          matchType: '2v2',
          status: 'draft',
          scoreA: null,
          scoreB: null,
          createdBy: MOCK_USER.id,
          createdAt: '2026-05-19T10:00:00Z',
          players: [{ userId: MOCK_USER.id, team: 'A', slot: 1 }],
        }),
      })
    })

    // Mock POST /matches/42/result
    await page.route('**/matches/42/result', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 42,
          matchType: '2v2',
          status: 'awaiting_confirmation',
          scoreA: 5,
          scoreB: 3,
          createdBy: MOCK_USER.id,
          createdAt: '2026-05-19T10:00:00Z',
          players: [],
        }),
      })
    })

    // Mock GET /matches/42 — loaded by match detail view after create
    await page.route('**/matches/42', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 42,
            matchType: '2v2',
            status: 'draft',
            scoreA: null,
            scoreB: null,
            createdBy: MOCK_USER.id,
            createdAt: '2026-05-19T10:00:00Z',
            players: [],
          }),
        })
      } else {
        await route.continue()
      }
    })

    // Mock GET /matches/42/confirmations
    await page.route('**/matches/42/confirmations', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          matchId: 42,
          confirmedCount: 0,
          quorumRequired: 3,
          quorumReached: false,
          confirmations: [],
        }),
      })
    })

    // Perform login (all API routes must be set up BEFORE login so they are active
    // when the app bootstraps during the login flow)
    await loginAsMockUser(page)
  })

  test('entering score and tapping "Crea Partita" calls POST /matches and POST /matches/:id/result', async ({ page }) => {
    // Track POST requests
    const postMatchesRequests: string[] = []
    const postResultRequests: Array<{ url: string; body: string }> = []

    page.on('request', async (req) => {
      if (req.method() === 'POST') {
        const url = req.url()
        if (url.match(/\/matches$/) || url.match(/\/matches\/$/)) {
          postMatchesRequests.push(url)
        }
        if (url.includes('/result')) {
          postResultRequests.push({ url, body: req.postData() ?? '' })
        }
      }
    })

    // Step 2: Navigate to match players view via hash change (preserves in-memory TanStack Query cache)
    await page.evaluate(() => { window.location.hash = '#/matches/new/players?format=2v2' })
    await page.waitForURL((url) => url.hash.includes('matches/new/players'), { timeout: 5_000 })
    // Wait for the page header that shows the match format
    await expect(page.getByRole('heading', { name: 'Partita 2v2' })).toBeVisible({ timeout: 5_000 })

    // Step 3 happens AFTER the players view is loaded — seed the cache at this point
    // so the QueryClient is available in the correct app context

    // Step 3: Seed the TanStack Query cache with a match that has a player.
    // This allows useUsers() (which derives users from the match query cache)
    // to return our mock user in the PlayerPicker.
    // The QueryClient is stored at app._context.provides['VUE_QUERY_CLIENT'] (string key).
    await page.evaluate((mockUser) => {
      const app = (document.getElementById('app') as any)?.__vue_app__
      if (!app) return
      const queryClient = app._context?.provides?.['VUE_QUERY_CLIENT']
      if (!queryClient || typeof queryClient.setQueryData !== 'function') return

      // Seed the match detail cache entry with a player
      queryClient.setQueryData(['match', 9999], {
        id: 9999,
        matchType: '2v2',
        status: 'draft',
        scoreA: null,
        scoreB: null,
        createdBy: mockUser.id,
        createdAt: '2026-05-19T10:00:00Z',
        players: [{
          userId: mockUser.id,
          team: 'A',
          slot: 1,
          displayName: mockUser.displayName,
          email: mockUser.email,
        }],
      })

      // Invalidate the users search cache so the PlayerPicker re-fetches
      // and picks up the newly seeded match player data
      queryClient.invalidateQueries({ queryKey: ['users'] })
    }, MOCK_USER)

    // Wait for the query cache to settle
    await page.waitForTimeout(500)

    // Step 4: Open player picker for Team A slot 1
    const emptySlotA1 = page.getByRole('button', {
      name: /Slot vuoto/i,
    }).first()
    await emptySlotA1.click()

    // Step 5: Player picker should be visible
    const pickerDialog = page.getByRole('dialog', { name: 'Seleziona giocatore' })
    await expect(pickerDialog).toBeVisible({ timeout: 5_000 })

    // Step 6: Wait for the user list to appear (from the seeded TanStack Query cache)
    const userRow = page.getByRole('option', { name: new RegExp(MOCK_USER.displayName, 'i') })
    await expect(userRow).toBeVisible({ timeout: 5_000 })
    await userRow.click()

    // Step 7: Picker closes and slot A1 now shows the user name
    await expect(pickerDialog).not.toBeVisible({ timeout: 3_000 })
    await expect(page.getByText(MOCK_USER.displayName)).toBeVisible()

    // Step 8: Enter score A = 5 (click "Aumenta punteggio" button for team A 5 times)
    const increaseBtns = page.getByRole('button', { name: 'Aumenta punteggio' })
    // There are 2 "Aumenta punteggio" buttons (one for A, one for B)
    const increaseA = increaseBtns.first()
    const increaseB = increaseBtns.last()

    for (let i = 0; i < 5; i++) {
      await increaseA.click()
    }
    for (let i = 0; i < 3; i++) {
      await increaseB.click()
    }

    // Verify score display shows 5 for A
    const scoreAInput = page.getByRole('textbox', { name: 'Punteggio Squadra A' })
    await expect(scoreAInput).toHaveValue('5')
    const scoreBInput = page.getByRole('textbox', { name: 'Punteggio Squadra B' })
    await expect(scoreBInput).toHaveValue('3')

    // Step 8: Tap "Crea Partita"
    const createBtn = page.getByRole('button', { name: 'Crea Partita' })
    await expect(createBtn).not.toBeDisabled({ timeout: 3_000 })
    await createBtn.click()

    // Step 9: Wait for navigation to match detail (e.g., /#/matches/42)
    await page.waitForURL(
      (url) => url.hash.includes('/matches/') && !url.hash.includes('new'),
      { timeout: 10_000 }
    )

    // Step 10: Assert POST /matches was called
    expect(postMatchesRequests.length, 'POST /matches should have been called').toBeGreaterThan(0)

    // Step 11: Assert POST /matches/:id/result was called
    expect(postResultRequests.length, 'POST /matches/:id/result should have been called').toBeGreaterThan(0)
  })
})
