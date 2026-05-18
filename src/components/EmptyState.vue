<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  context: 'no-matches' | 'no-results' | 'leaderboard-empty' | 'error'
  query?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  action: []
  retry: []
}>()

interface StateConfig {
  message: string
  cta: string
  ctaVariant: 'amber' | 'ghost' | 'outlined'
  emitEvent: 'action' | 'retry'
}

const config = computed<StateConfig>(() => {
  switch (props.context) {
    case 'no-matches':
      return {
        message: 'Nessuna partita ancora. Creane una!',
        cta: 'Nuova partita',
        ctaVariant: 'amber',
        emitEvent: 'action',
      }
    case 'no-results':
      return {
        message: props.query
          ? `Nessun utente trovato per «${props.query}»`
          : 'Nessun risultato trovato.',
        cta: 'Cancella ricerca',
        ctaVariant: 'ghost',
        emitEvent: 'action',
      }
    case 'leaderboard-empty':
      return {
        message: 'Nessuna partita confermata questo periodo.',
        cta: 'Vedi tutto il tempo',
        ctaVariant: 'ghost',
        emitEvent: 'action',
      }
    case 'error':
    default:
      return {
        message: 'Errore nel caricamento. Riprova.',
        cta: 'Riprova',
        ctaVariant: 'outlined',
        emitEvent: 'retry',
      }
  }
})

function handleCta() {
  if (config.value.emitEvent === 'retry') {
    emit('retry')
  } else {
    emit('action')
  }
}
</script>

<template>
  <div class="py-16 flex flex-col items-center gap-4" role="status">
    <!-- Illustration -->
    <div class="w-20 h-20 flex items-center justify-center" aria-hidden="true">
      <!-- Soccer field — no-matches -->
      <svg
        v-if="context === 'no-matches'"
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="w-full h-full"
      >
        <rect width="80" height="80" rx="12" fill="#e4f2f0"/>
        <rect x="12" y="24" width="56" height="32" rx="4" stroke="#27bfaa" stroke-width="2" fill="none"/>
        <circle cx="40" cy="40" r="8" stroke="#27bfaa" stroke-width="2" fill="none"/>
        <line x1="40" y1="24" x2="40" y2="56" stroke="#27bfaa" stroke-width="2"/>
      </svg>
      <!-- Magnifier — no-results -->
      <svg
        v-else-if="context === 'no-results'"
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="w-full h-full"
      >
        <rect width="80" height="80" rx="12" fill="#e4f2f0"/>
        <circle cx="34" cy="34" r="16" stroke="#27bfaa" stroke-width="2" fill="none"/>
        <line x1="46" y1="46" x2="62" y2="62" stroke="#27bfaa" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
      <!-- Trophy — leaderboard-empty -->
      <svg
        v-else-if="context === 'leaderboard-empty'"
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="w-full h-full"
      >
        <rect width="80" height="80" rx="12" fill="#e4f2f0"/>
        <path d="M28 20h24v20a12 12 0 01-24 0V20z" stroke="#27bfaa" stroke-width="2" fill="none"/>
        <path d="M28 28H18a4 4 0 004 4h6M52 28h10a4 4 0 01-4 4h-6" stroke="#27bfaa" stroke-width="2"/>
        <line x1="40" y1="52" x2="40" y2="60" stroke="#27bfaa" stroke-width="2"/>
        <line x1="32" y1="60" x2="48" y2="60" stroke="#27bfaa" stroke-width="2"/>
      </svg>
      <!-- Cloud X — error -->
      <svg
        v-else
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="w-full h-full"
      >
        <rect width="80" height="80" rx="12" fill="#fde8e5"/>
        <path d="M24 52a12 12 0 010-24c1.3 0 2.56.2 3.74.58A16 16 0 1156 44H24z" stroke="#d73a2a" stroke-width="2" fill="none"/>
        <line x1="34" y1="34" x2="46" y2="46" stroke="#d73a2a" stroke-width="2" stroke-linecap="round"/>
        <line x1="46" y1="34" x2="34" y2="46" stroke="#d73a2a" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </div>

    <!-- Message -->
    <p class="text-center max-w-xs text-neutral-500 text-base text-wrap-pretty">
      {{ config.message }}
    </p>

    <!-- CTA button -->
    <button
      type="button"
      :class="[
        'min-h-tap min-w-tap px-5 rounded-lg font-semibold text-base transition-colors duration-150',
        'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500',
        config.ctaVariant === 'amber'
          ? 'bg-amber-500 hover:bg-amber-600 text-white'
          : config.ctaVariant === 'outlined'
          ? 'border border-teal-500 text-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900/20'
          : 'text-teal-500 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20',
      ]"
      @click="handleCta"
    >
      {{ config.cta }}
    </button>
  </div>
</template>
