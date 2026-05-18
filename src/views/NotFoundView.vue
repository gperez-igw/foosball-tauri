<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div
    class="
      min-h-screen flex flex-col items-center justify-center
      bg-[var(--color-bg)] px-6
    "
  >
    <div class="py-16 flex flex-col items-center gap-6 text-center max-w-xs">
      <!-- 404 illustration -->
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="w-28 h-28"
        aria-hidden="true"
      >
        <rect width="120" height="120" rx="16" fill="#e4f2f0"/>
        <text
          x="60"
          y="65"
          font-family="Sora, sans-serif"
          font-size="36"
          font-weight="700"
          fill="#179e8a"
          text-anchor="middle"
        >404</text>
        <path d="M30 90 Q60 110 90 90" stroke="#27bfaa" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>

      <h1 class="font-heading text-3xl font-bold text-[var(--color-text-primary)]">
        Pagina non trovata
      </h1>
      <p class="text-base text-neutral-500">
        La pagina che stai cercando non esiste o è stata spostata.
      </p>
      <button
        type="button"
        class="
          min-h-tap px-6 rounded-lg
          bg-teal-500 hover:bg-teal-600 active:bg-teal-700
          text-white font-semibold text-base
          transition-colors duration-150
          focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
          active:scale-[0.97]
        "
        @click="router.push('/')"
      >
        Torna alla home
      </button>
    </div>
  </div>
</template>
