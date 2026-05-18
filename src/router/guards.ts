import type { NavigationGuard } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export const authGuard: NavigationGuard = (to, _from, next) => {
  const auth = useAuthStore()

  // Public routes skip auth check
  if (to.meta.public) {
    // If already authenticated, redirect to home
    if (auth.isAuthenticated) {
      return next({ path: '/' })
    }
    return next()
  }

  // Protected routes require auth
  if (!auth.isAuthenticated) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  // Admin-only routes
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return next({ path: '/' })
  }

  next()
}
