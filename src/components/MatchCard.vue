<script setup lang="ts">
import { computed } from 'vue'
import type { MatchSummary } from '@/api/types'
import StatusBadge from './StatusBadge.vue'

interface Props {
  match: MatchSummary
  variant?: 'default' | 'compact' | 'admin'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
})

const emit = defineEmits<{
  click: []
  overflow: []
}>()

const hasScore = computed(() =>
  props.match.scoreA !== null && props.match.scoreB !== null
)

const isAwaiting = computed(() => props.match.status === 'awaiting_confirmation')

// Quorum progress
const quorumPct = computed(() => {
  if (!isAwaiting.value) return 0
  // We don't have quorum data on MatchSummary — use player count as approximation
  return 0
})

const formattedDate = computed(() => {
  const d = new Date(props.match.createdAt)
  return new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
})

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    emit('click')
  }
}
</script>

<template>
  <article
    :class="[
      'relative rounded-xl p-4 transition-all duration-150 cursor-pointer select-none',
      'bg-neutral-100 dark:bg-neutral-800 shadow-sm',
      'hover:bg-white dark:hover:bg-neutral-700 hover:shadow',
      'active:scale-[0.98]',
      'focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2',
      'outline-none',
    ]"
    role="button"
    tabindex="0"
    :aria-label="`Partita ${match.matchType} — ${match.status}`"
    @click="emit('click')"
    @keydown="handleKeydown"
  >
    <!-- Header row: status badge + score/live dot -->
    <div class="flex items-start justify-between gap-2 mb-3">
      <StatusBadge :status="match.status" />

      <!-- Admin overflow button -->
      <button
        v-if="variant === 'admin'"
        type="button"
        class="
          absolute top-3 right-3
          w-8 h-8 rounded-full
          flex items-center justify-center
          text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300
          hover:bg-neutral-200 dark:hover:bg-neutral-700
          transition-colors duration-150
          focus-visible:ring-2 focus-visible:ring-teal-500
        "
        aria-label="Opzioni partita"
        @click.stop="emit('overflow')"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="5" r="1.5"/>
          <circle cx="12" cy="12" r="1.5"/>
          <circle cx="12" cy="19" r="1.5"/>
        </svg>
      </button>

      <!-- Score display -->
      <div
        v-if="hasScore"
        class="font-heading text-2xl font-bold tabular-nums text-[var(--color-text-primary)]"
        :aria-label="`Risultato: ${match.scoreA} a ${match.scoreB}`"
      >
        {{ match.scoreA }} : {{ match.scoreB }}
      </div>
    </div>

    <!-- Team avatars — MatchSummary has no players array; show slot placeholders -->
    <div class="flex items-center gap-2 mb-3">
      <div class="flex -space-x-1">
        <div
          class="w-8 h-8 rounded-full bg-neutral-200 dark:bg-neutral-700 border-2 border-dashed border-neutral-300 flex items-center justify-center"
          aria-hidden="true"
        >
          <span class="text-[10px] text-neutral-400">A</span>
        </div>
      </div>
      <span class="text-neutral-300 font-heading font-bold text-sm">vs</span>
      <div class="flex -space-x-1">
        <div
          class="w-8 h-8 rounded-full bg-neutral-200 dark:bg-neutral-700 border-2 border-dashed border-neutral-300 flex items-center justify-center"
          aria-hidden="true"
        >
          <span class="text-[10px] text-neutral-400">B</span>
        </div>
      </div>
    </div>

    <!-- Quorum progress bar -->
    <div
      v-if="isAwaiting"
      class="mb-2"
      role="progressbar"
      :aria-valuenow="quorumPct"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div class="h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-700">
        <div
          class="h-full bg-teal-500 rounded-full transition-all duration-500"
          :style="{ width: `${quorumPct}%` }"
        />
      </div>
    </div>

    <!-- Footer: timestamp -->
    <div class="flex justify-end">
      <time
        :datetime="match.createdAt"
        class="text-[10px] text-neutral-400"
      >
        {{ formattedDate }}
      </time>
    </div>
  </article>
</template>
