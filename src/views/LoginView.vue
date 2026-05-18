<script setup lang="ts">
import { useAuth } from '@/composables/useAuth'

const { isLoggingIn, loginError, login } = useAuth()
</script>

<template>
  <div class="flex flex-col items-center gap-8 px-6 py-8">
    <!-- Logo -->
    <img
      src="/logo.svg"
      alt="Foosball Aziendale"
      class="w-20 h-20"
      onerror="this.style.display='none'"
    />
    <!-- Fallback logo if svg missing -->
    <div
      class="w-20 h-20 rounded-2xl bg-teal-500 flex items-center justify-center shadow-lg"
      aria-hidden="true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="w-12 h-12 text-white"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <circle cx="12" cy="12" r="10" stroke-width="1.5"/>
        <line x1="2" y1="12" x2="22" y2="12" stroke-width="1.5"/>
        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" stroke-width="1.5"/>
      </svg>
    </div>

    <!-- Title -->
    <div class="text-center space-y-2">
      <h1 class="font-heading text-3xl font-bold text-[var(--color-text-primary)] text-wrap-balance">
        Foosball Aziendale
      </h1>
      <p class="text-base text-neutral-500">
        Accedi per iniziare
      </p>
    </div>

    <!-- Login button -->
    <div class="w-full space-y-4">
      <button
        type="button"
        :disabled="isLoggingIn"
        :aria-busy="isLoggingIn"
        class="
          w-full min-h-tap px-5 rounded-lg
          bg-teal-500 hover:bg-teal-600 active:bg-teal-700
          text-white font-semibold text-base
          flex items-center justify-center gap-3
          transition-colors duration-150
          focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
          disabled:opacity-70 disabled:cursor-not-allowed
          active:scale-[0.97]
        "
        @click="login"
      >
        <!-- Microsoft icon -->
        <svg
          v-if="!isLoggingIn"
          xmlns="http://www.w3.org/2000/svg"
          class="w-5 h-5"
          viewBox="0 0 23 23"
          fill="none"
          aria-hidden="true"
        >
          <path d="M1 1h10v10H1z" fill="#f25022"/>
          <path d="M12 1h10v10H12z" fill="#7fba00"/>
          <path d="M1 12h10v10H1z" fill="#00a4ef"/>
          <path d="M12 12h10v10H12z" fill="#ffb900"/>
        </svg>

        <!-- Spinner -->
        <svg
          v-else
          class="w-5 h-5 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>

        <span>{{ isLoggingIn ? 'Accesso in corso…' : 'Accedi con Microsoft' }}</span>
      </button>

      <!-- Error message -->
      <p
        v-if="loginError"
        role="alert"
        aria-live="assertive"
        class="text-sm text-error-500 text-center"
      >
        {{ loginError }}
      </p>
    </div>

    <!-- Footer -->
    <footer class="text-[10px] text-neutral-400 text-center mt-auto">
      © 2026 Foosball Aziendale
    </footer>
  </div>
</template>
