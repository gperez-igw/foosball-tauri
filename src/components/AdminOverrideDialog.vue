<script setup lang="ts">
import { ref, watch } from 'vue'
import type { MatchSummary } from '@/api/types'
import ScoreInput from './ScoreInput.vue'

interface Props {
  visible: boolean
  match: MatchSummary | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  save: [payload: { matchId: number; scoreA: number; scoreB: number; reason?: string }]
}>()

const scoreA = ref<number | null>(null)
const scoreB = ref<number | null>(null)
const reason = ref('')
const isSaving = ref(false)

// Pre-fill from match when dialog opens; reset isSaving when dialog closes
watch(() => props.visible, (val) => {
  if (val && props.match) {
    scoreA.value = props.match.scoreA
    scoreB.value = props.match.scoreB
    reason.value = ''
  }
  if (!val) {
    // Parent closed the dialog (success or cancel) — reset loading state
    isSaving.value = false
  }
})

function handleClose() {
  emit('update:visible', false)
}

function handleSave() {
  if (!props.match || scoreA.value === null || scoreB.value === null) return
  // M-1: set loading state before delegating to parent via 'save' emit.
  // Parent closes the dialog (visible → false) when done, which resets isSaving via watcher.
  isSaving.value = true
  emit('save', {
    matchId: props.match.id,
    scoreA: scoreA.value,
    scoreB: scoreB.value,
    reason: reason.value.trim() || undefined,
  })
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') handleClose()
}
</script>

<template>
  <!-- Backdrop -->
  <Transition name="backdrop">
    <div
      v-if="visible"
      class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      aria-hidden="true"
      @click="handleClose"
    />
  </Transition>

  <!-- Dialog -->
  <Transition name="dialog">
    <div
      v-if="visible"
      class="
        fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4
        pointer-events-none
      "
    >
      <div
        class="
          w-full max-w-md rounded-xl shadow-lg
          bg-white dark:bg-neutral-800
          pointer-events-auto
        "
        role="dialog"
        aria-modal="true"
        :aria-label="`Modifica risultato — #${match?.id}`"
        @keydown="handleKeydown"
      >
        <!-- Header -->
        <div class="px-6 pt-6 pb-0">
          <h2 class="font-heading text-2xl font-semibold text-[var(--color-text-primary)]">
            Modifica risultato — #{{ match?.id }}
          </h2>
        </div>

        <!-- Content -->
        <div class="px-6 py-4">
          <ScoreInput
            v-model:scoreA="scoreA"
            v-model:scoreB="scoreB"
            :optional="false"
          />

          <!-- Reason field -->
          <div class="mt-4">
            <label
              for="override-reason"
              class="block text-sm font-medium text-neutral-600 dark:text-neutral-300 mb-1"
            >
              Motivo (opzionale)
            </label>
            <textarea
              id="override-reason"
              v-model="reason"
              :maxlength="1000"
              rows="3"
              class="
                w-full px-4 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700
                bg-transparent text-base text-[var(--color-text-primary)]
                placeholder:text-neutral-300
                focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent
                resize-none transition-colors duration-150
              "
              placeholder="Inserisci un motivo per la modifica..."
            />
            <p class="text-[10px] text-neutral-400 mt-1 text-right">
              {{ reason.length }}/1000
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 pb-6 flex gap-3 justify-end">
          <button
            type="button"
            class="
              min-h-tap px-5 rounded-lg font-semibold text-base
              text-teal-500 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20
              transition-colors duration-150
              focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
            "
            @click="handleClose"
          >
            Annulla
          </button>
          <button
            type="button"
            :disabled="isSaving || scoreA === null || scoreB === null"
            class="
              min-h-tap px-5 rounded-lg font-semibold text-base
              bg-teal-500 hover:bg-teal-600 text-white
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors duration-150
              focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
            "
            :aria-busy="isSaving"
            @click="handleSave"
          >
            <span v-if="isSaving">Salvataggio…</span>
            <span v-else>Salva</span>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.backdrop-enter-active, .backdrop-leave-active { transition: opacity 200ms ease-out; }
.backdrop-enter-from, .backdrop-leave-to { opacity: 0; }
.dialog-enter-active { transition: all 200ms ease-out; }
.dialog-leave-active { transition: all 150ms ease-in; }
.dialog-enter-from, .dialog-leave-to { opacity: 0; transform: scale(0.97); }
</style>
