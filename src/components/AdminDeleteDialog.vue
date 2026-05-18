<script setup lang="ts">
interface Props {
  visible: boolean
  matchId: number | null
}

defineProps<Props>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: [matchId: number]
}>()

function handleClose() {
  emit('update:visible', false)
}

function handleConfirm(matchId: number | null) {
  if (matchId === null) return
  emit('confirm', matchId)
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
      class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 pointer-events-none"
    >
      <div
        class="w-full max-w-md rounded-xl shadow-lg bg-white dark:bg-neutral-800 pointer-events-auto"
        role="alertdialog"
        aria-modal="true"
        :aria-label="`Elimina partita #${matchId}?`"
        aria-describedby="delete-dialog-desc"
        @keydown="handleKeydown"
      >
        <!-- Header -->
        <div class="px-6 pt-6 pb-0">
          <h2 class="font-heading text-2xl font-semibold text-[var(--color-text-primary)]">
            Elimina partita #{{ matchId }}?
          </h2>
        </div>

        <!-- Content -->
        <div class="px-6 py-4">
          <p
            id="delete-dialog-desc"
            class="text-base text-neutral-500 dark:text-neutral-400 text-wrap-pretty"
          >
            Questa azione è irreversibile. La partita sarà rimossa dalla classifica.
          </p>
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
            class="
              min-h-tap px-5 rounded-lg font-semibold text-base
              bg-error-500 hover:bg-red-700 text-white
              transition-colors duration-150
              focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-error-500
              active:scale-[0.97]
            "
            @click="handleConfirm(matchId)"
          >
            Elimina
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
