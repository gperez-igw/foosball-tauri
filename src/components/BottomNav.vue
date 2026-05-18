<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { isAdmin } = storeToRefs(auth)

interface NavItem {
  label: string
  icon: string
  to: string
  isFab?: boolean
}

const navItems = computed<NavItem[]>(() => [
  { label: 'Home',       icon: 'home',   to: '/' },
  { label: 'Classifica', icon: 'trophy', to: '/leaderboard' },
  { label: 'Nuova',      icon: 'plus',   to: '/matches/new', isFab: true },
  { label: 'Profilo',    icon: 'person', to: '/profile' },
  ...(isAdmin.value ? [{ label: 'Admin', icon: 'shield', to: '/admin' }] : []),
])

function isActive(to: string): boolean {
  if (to === '/') return route.path === '/'
  return route.path.startsWith(to)
}
</script>

<template>
  <nav
    role="navigation"
    aria-label="Navigazione principale"
    class="
      fixed bottom-0 left-0 right-0 z-50 h-16
      bg-[var(--color-surface-raised)]
      border-t border-[var(--color-border)]
      flex items-center justify-around px-2
      lg:hidden
    "
    :style="{ paddingBottom: 'env(safe-area-inset-bottom)' }"
  >
    <template v-for="item in navItems" :key="item.to">
      <!-- FAB — center button -->
      <button
        v-if="item.isFab"
        type="button"
        class="
          w-12 h-12 rounded-full
          bg-amber-500 hover:bg-amber-600
          active:scale-95
          text-white shadow
          hover:shadow-lg
          flex items-center justify-center
          transition-all duration-150
          focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500
          min-w-tap min-h-tap
        "
        :aria-label="item.label"
        @click="router.push(item.to)"
      >
        <!-- Plus icon -->
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2.5"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>

      <!-- Regular nav item -->
      <a
        v-else
        :href="`#${item.to}`"
        :aria-current="isActive(item.to) ? 'page' : undefined"
        :class="[
          'flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-lg min-w-[56px] min-h-tap',
          'transition-colors duration-150',
          'focus-visible:ring-2 focus-visible:ring-teal-500',
          isActive(item.to)
            ? 'text-teal-500 dark:text-teal-400'
            : 'text-neutral-400 dark:text-neutral-500 hover:text-teal-400',
        ]"
        @click.prevent="router.push(item.to)"
      >
        <!-- Home icon -->
        <svg
          v-if="item.icon === 'home'"
          xmlns="http://www.w3.org/2000/svg"
          class="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        <!-- Trophy icon -->
        <svg
          v-else-if="item.icon === 'trophy'"
          xmlns="http://www.w3.org/2000/svg"
          class="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 2v4m0 0C10 6 8 8 8 10c0 3.314 1.686 6 4 6s4-2.686 4-6c0-2-2-4-4-4zM8 10H4a1 1 0 00-1 1v1a5 5 0 005 5m8-6h4a1 1 0 011 1v1a5 5 0 01-5 5M9 21h6" />
        </svg>
        <!-- Person icon -->
        <svg
          v-else-if="item.icon === 'person'"
          xmlns="http://www.w3.org/2000/svg"
          class="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <!-- Shield icon (admin) -->
        <svg
          v-else-if="item.icon === 'shield'"
          xmlns="http://www.w3.org/2000/svg"
          class="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>

        <span class="text-[13px] font-medium leading-none">{{ item.label }}</span>
      </a>
    </template>
  </nav>
</template>
