<script setup lang="ts">
interface Props {
  title: string
  showBack?: boolean
  actionIcon?: string | null
  actionLabel?: string
}

withDefaults(defineProps<Props>(), {
  showBack: false,
  actionIcon: null,
  actionLabel: 'Azione',
})

const emit = defineEmits<{
  action: []
}>()

import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<template>
  <header
    role="banner"
    class="flex items-center h-14 px-4 gap-3 bg-[var(--color-bg)] sticky top-0 z-10"
  >
    <!-- Back button -->
    <button
      v-if="showBack"
      type="button"
      class="
        w-12 h-12 rounded-full flex items-center justify-center
        text-[var(--color-text-primary)]
        hover:bg-neutral-100 dark:hover:bg-neutral-800
        active:scale-95
        transition-colors duration-150
        focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
        min-w-tap min-h-tap
      "
      aria-label="Torna indietro"
      @click="router.back()"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
    </button>

    <!-- Title -->
    <h1 class="font-heading text-xl font-semibold flex-1 text-[var(--color-text-primary)] text-wrap-balance">
      {{ title }}
    </h1>

    <!-- Default action button slot -->
    <slot name="action">
      <button
        v-if="actionIcon"
        type="button"
        class="
          w-12 h-12 rounded-full flex items-center justify-center
          text-[var(--color-text-primary)]
          hover:bg-neutral-100 dark:hover:bg-neutral-800
          active:scale-95
          transition-colors duration-150
          focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
          min-w-tap min-h-tap
        "
        :aria-label="actionLabel"
        @click="emit('action')"
      >
        <!-- Refresh icon -->
        <svg
          v-if="actionIcon === 'refresh'"
          xmlns="http://www.w3.org/2000/svg"
          class="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <!-- Generic icon placeholder -->
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          class="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="1" />
          <circle cx="12" cy="5" r="1" />
          <circle cx="12" cy="19" r="1" />
        </svg>
      </button>
    </slot>
  </header>
</template>
