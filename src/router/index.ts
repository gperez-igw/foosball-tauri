import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { defineAsyncComponent } from 'vue'
import { authGuard } from './guards'

// Synchronous imports for layouts
import AppLayout from '@/layouts/AppLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'

// Lazy-loaded views
const LoginView = defineAsyncComponent(() => import('@/views/LoginView.vue'))
const HomeView = defineAsyncComponent(() => import('@/views/HomeView.vue'))
const MatchNewView = defineAsyncComponent(() => import('@/views/MatchNewView.vue'))
const MatchPlayersView = defineAsyncComponent(() => import('@/views/MatchPlayersView.vue'))
const MatchDetailView = defineAsyncComponent(() => import('@/views/MatchDetailView.vue'))
const LeaderboardView = defineAsyncComponent(() => import('@/views/LeaderboardView.vue'))
const ProfileView = defineAsyncComponent(() => import('@/views/ProfileView.vue'))
const AdminView = defineAsyncComponent(() => import('@/views/AdminView.vue'))
const NotFoundView = defineAsyncComponent(() => import('@/views/NotFoundView.vue'))

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    component: AuthLayout,
    meta: { public: true },
    children: [
      {
        path: '',
        component: LoginView,
        name: 'login',
      },
    ],
  },
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        component: HomeView,
        name: 'home',
      },
      {
        path: 'matches/new',
        component: MatchNewView,
        name: 'match-new',
      },
      {
        path: 'matches/new/players',
        component: MatchPlayersView,
        name: 'match-players',
      },
      {
        path: 'matches/:id',
        component: MatchDetailView,
        name: 'match-detail',
        props: true,
      },
      {
        path: 'leaderboard',
        component: LeaderboardView,
        name: 'leaderboard',
      },
      {
        path: 'profile',
        component: ProfileView,
        name: 'profile',
      },
      {
        path: 'admin',
        component: AdminView,
        name: 'admin',
        meta: { requiresAdmin: true },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    component: NotFoundView,
    name: 'not-found',
  },
]

const router = createRouter({
  // REQUIRED for Tauri: hash history (no server-side path rewriting)
  history: createWebHashHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

// Global navigation guard
router.beforeEach(authGuard)

// Extend RouteMeta types
declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    requiresAuth?: boolean
    requiresAdmin?: boolean
  }
}

export default router
