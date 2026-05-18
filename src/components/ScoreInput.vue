<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  scoreA: number | null
  scoreB: number | null
  teamALabel?: string
  teamBLabel?: string
  optional?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  teamALabel: 'Squadra A',
  teamBLabel: 'Squadra B',
  optional: false,
  disabled: false,
})

const emit = defineEmits<{
  'update:scoreA': [value: number | null]
  'update:scoreB': [value: number | null]
}>()

const MIN_SCORE = 0
const MAX_SCORE = 20

const scoreAError = computed(() => {
  if (props.optional) return null
  if (props.scoreA === null) return 'Inserisci il punteggio'
  if (props.scoreA < MIN_SCORE || props.scoreA > MAX_SCORE) return `Valore tra ${MIN_SCORE} e ${MAX_SCORE}`
  return null
})

const scoreBError = computed(() => {
  if (props.optional) return null
  if (props.scoreB === null) return 'Inserisci il punteggio'
  if (props.scoreB < MIN_SCORE || props.scoreB > MAX_SCORE) return `Valore tra ${MIN_SCORE} e ${MAX_SCORE}`
  return null
})

function increment(team: 'A' | 'B') {
  if (props.disabled) return
  const current = team === 'A' ? (props.scoreA ?? 0) : (props.scoreB ?? 0)
  const next = Math.min(current + 1, MAX_SCORE)
  if (team === 'A') emit('update:scoreA', next)
  else emit('update:scoreB', next)
}

function decrement(team: 'A' | 'B') {
  if (props.disabled) return
  const current = team === 'A' ? (props.scoreA ?? 0) : (props.scoreB ?? 0)
  const next = Math.max(current - 1, MIN_SCORE)
  if (team === 'A') emit('update:scoreA', next)
  else emit('update:scoreB', next)
}

function onInput(team: 'A' | 'B', event: Event) {
  const val = parseInt((event.target as HTMLInputElement).value, 10)
  const clamped = isNaN(val) ? null : Math.max(MIN_SCORE, Math.min(val, MAX_SCORE))
  if (team === 'A') emit('update:scoreA', clamped)
  else emit('update:scoreB', clamped)
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex items-center justify-center gap-4">
      <!-- Score A -->
      <div class="flex flex-col items-center gap-1">
        <span class="text-xs text-neutral-400">{{ teamALabel }}</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="
              w-12 h-12 rounded-xl border-2 border-neutral-200
              flex items-center justify-center
              text-neutral-500 hover:text-teal-500 hover:border-teal-300
              active:scale-95 transition-all duration-150
              focus-visible:ring-2 focus-visible:ring-teal-500
              disabled:opacity-50 disabled:cursor-not-allowed
            "
            :disabled="disabled || (scoreA ?? 0) <= MIN_SCORE"
            aria-label="Riduci punteggio"
            @click="decrement('A')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4" />
            </svg>
          </button>

          <div class="flex flex-col items-center">
            <input
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              :value="scoreA ?? ''"
              :disabled="disabled"
              :class="[
                'w-16 h-16 text-center rounded-xl font-heading text-4xl font-bold tabular-nums',
                'border-2 transition-all duration-150',
                'focus:outline-none focus:ring-2 focus:ring-teal-500/20',
                disabled ? 'opacity-50 cursor-not-allowed bg-neutral-100 border-neutral-200' : 'bg-neutral-50 dark:bg-neutral-800',
                scoreAError ? 'border-error-500' : 'border-neutral-200 focus:border-teal-500',
              ]"
              aria-label="Punteggio Squadra A"
              @input="onInput('A', $event)"
            />
            <p v-if="scoreAError" class="text-[10px] text-error-500 mt-0.5" role="alert">{{ scoreAError }}</p>
          </div>

          <button
            type="button"
            class="
              w-12 h-12 rounded-xl border-2 border-neutral-200
              flex items-center justify-center
              text-neutral-500 hover:text-teal-500 hover:border-teal-300
              active:scale-95 transition-all duration-150
              focus-visible:ring-2 focus-visible:ring-teal-500
              disabled:opacity-50 disabled:cursor-not-allowed
            "
            :disabled="disabled || (scoreA ?? 0) >= MAX_SCORE"
            aria-label="Aumenta punteggio"
            @click="increment('A')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Separator -->
      <span class="font-heading text-4xl font-bold text-neutral-300 mt-4">:</span>

      <!-- Score B -->
      <div class="flex flex-col items-center gap-1">
        <span class="text-xs text-neutral-400">{{ teamBLabel }}</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="
              w-12 h-12 rounded-xl border-2 border-neutral-200
              flex items-center justify-center
              text-neutral-500 hover:text-teal-500 hover:border-teal-300
              active:scale-95 transition-all duration-150
              focus-visible:ring-2 focus-visible:ring-teal-500
              disabled:opacity-50 disabled:cursor-not-allowed
            "
            :disabled="disabled || (scoreB ?? 0) <= MIN_SCORE"
            aria-label="Riduci punteggio"
            @click="decrement('B')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4" />
            </svg>
          </button>

          <div class="flex flex-col items-center">
            <input
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              :value="scoreB ?? ''"
              :disabled="disabled"
              :class="[
                'w-16 h-16 text-center rounded-xl font-heading text-4xl font-bold tabular-nums',
                'border-2 transition-all duration-150',
                'focus:outline-none focus:ring-2 focus:ring-teal-500/20',
                disabled ? 'opacity-50 cursor-not-allowed bg-neutral-100 border-neutral-200' : 'bg-neutral-50 dark:bg-neutral-800',
                scoreBError ? 'border-error-500' : 'border-neutral-200 focus:border-teal-500',
              ]"
              aria-label="Punteggio Squadra B"
              @input="onInput('B', $event)"
            />
            <p v-if="scoreBError" class="text-[10px] text-error-500 mt-0.5" role="alert">{{ scoreBError }}</p>
          </div>

          <button
            type="button"
            class="
              w-12 h-12 rounded-xl border-2 border-neutral-200
              flex items-center justify-center
              text-neutral-500 hover:text-teal-500 hover:border-teal-300
              active:scale-95 transition-all duration-150
              focus-visible:ring-2 focus-visible:ring-teal-500
              disabled:opacity-50 disabled:cursor-not-allowed
            "
            :disabled="disabled || (scoreB ?? 0) >= MAX_SCORE"
            aria-label="Aumenta punteggio"
            @click="increment('B')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
