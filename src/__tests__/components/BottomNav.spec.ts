/**
 * BottomNav unit tests — active tab, admin visibility, tap targets, FAB amber
 * Spec ref: test-criteria.md §NAV-1, §TEST-1
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BottomNav from '@/components/BottomNav.vue'

function createTestRouter(initialPath: string = '/') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>Home</div>' } },
      { path: '/leaderboard', component: { template: '<div>LB</div>' } },
      { path: '/matches/new', component: { template: '<div>New</div>' } },
      { path: '/profile', component: { template: '<div>Profile</div>' } },
      { path: '/admin', component: { template: '<div>Admin</div>' } },
    ],
  })
  return router
}

async function mountNav(options: {
  isAdmin?: boolean
  initialPath?: string
} = {}) {
  const router = createTestRouter()
  await router.push(options.initialPath ?? '/')
  await router.isReady()

  const wrapper = mount(BottomNav, {
    global: {
      plugins: [
        createTestingPinia({
          initialState: {
            auth: { user: { id: 1, isAdmin: options.isAdmin ?? false }, isAuthenticated: true },
          },
        }),
        router,
      ],
    },
  })

  // Sync the auth store state so isAdmin computed propagates
  const auth = useAuthStore()
  auth.isAdmin = options.isAdmin ?? false

  return { wrapper, router, auth }
}

describe('BottomNav', () => {
  // ── Accessibility landmark ────────────────────────────────────────────────

  it('renders nav with aria-label "Navigazione principale"', async () => {
    const { wrapper } = await mountNav()
    const nav = wrapper.find('nav')
    expect(nav.exists()).toBe(true)
    expect(nav.attributes('aria-label')).toBe('Navigazione principale')
  })

  // ── Active tab indicator ──────────────────────────────────────────────────

  it('Home tab has aria-current="page" when at /', async () => {
    const { wrapper } = await mountNav({ initialPath: '/' })
    const homeLink = wrapper.findAll('a').find(a => a.text().includes('Home'))
    expect(homeLink).toBeTruthy()
    expect(homeLink!.attributes('aria-current')).toBe('page')
  })

  it('no other tab has aria-current when at /', async () => {
    const { wrapper } = await mountNav({ initialPath: '/' })
    const links = wrapper.findAll('a')
    const activeLinks = links.filter(
      a => a.attributes('aria-current') === 'page' && !a.text().includes('Home'),
    )
    expect(activeLinks.length).toBe(0)
  })

  it('Classifica tab has aria-current="page" when at /leaderboard', async () => {
    const { wrapper } = await mountNav({ initialPath: '/leaderboard' })
    const lbLink = wrapper.findAll('a').find(a => a.text().includes('Classifica'))
    expect(lbLink).toBeTruthy()
    expect(lbLink!.attributes('aria-current')).toBe('page')
  })

  // ── Admin tab visibility ──────────────────────────────────────────────────

  it('Admin tab NOT visible when isAdmin=false', async () => {
    const { wrapper } = await mountNav({ isAdmin: false })
    const adminLinks = wrapper.findAll('a').filter(a => a.text().includes('Admin'))
    expect(adminLinks.length).toBe(0)
  })

  it('Admin tab visible when isAdmin=true', async () => {
    // We need to set isAdmin on the store BEFORE mounting so the computed evaluates correctly
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()

    const pinia = createTestingPinia({ stubActions: false })
    const wrapper = mount(BottomNav, {
      global: { plugins: [pinia, router] },
    })
    const auth = useAuthStore()
    auth.isAdmin = true
    await wrapper.vm.$nextTick()

    const adminLinks = wrapper.findAll('a').filter(a => a.text().includes('Admin'))
    expect(adminLinks.length).toBeGreaterThan(0)
  })

  // ── FAB amber button ──────────────────────────────────────────────────────

  it('FAB center button has bg-amber-500 class', async () => {
    const { wrapper } = await mountNav()
    const fab = wrapper.find('button[aria-label="Nuova"]')
    expect(fab.exists()).toBe(true)
    expect(fab.classes()).toContain('bg-amber-500')
  })

  // ── Tap target size (via CSS classes) ────────────────────────────────────

  it('all nav links have min-h-tap class', async () => {
    const { wrapper } = await mountNav()
    const links = wrapper.findAll('a')
    links.forEach(link => {
      expect(link.classes()).toContain('min-h-tap')
    })
  })

  it('FAB button has min-w-tap and min-h-tap classes', async () => {
    const { wrapper } = await mountNav()
    const fab = wrapper.find('button')
    expect(fab.classes()).toContain('min-w-tap')
    expect(fab.classes()).toContain('min-h-tap')
  })

  // ── Regular tabs count ────────────────────────────────────────────────────

  it('renders 4 regular nav items when isAdmin=false', async () => {
    const { wrapper } = await mountNav({ isAdmin: false })
    // 3 regular links + 1 FAB button = 1 button + 3 links (home, leaderboard, profile)
    const links = wrapper.findAll('a')
    expect(links.length).toBe(3)
  })
})
