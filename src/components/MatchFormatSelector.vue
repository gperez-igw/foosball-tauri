<script setup lang="ts">
import type { MatchType } from '@/api/types'

interface Props {
  modelValue: MatchType
}

defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: MatchType]
}>()

const formats: MatchType[] = ['1v1', '2v2', '4v4']

function handleKeydown(e: KeyboardEvent, current: MatchType) {
  const idx = formats.indexOf(current)
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault()
    const next = formats[(idx + 1) % formats.length]
    emit('update:modelValue', next)
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault()
    const prev = formats[(idx - 1 + formats.length) % formats.length]
    emit('update:modelValue', prev)
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    emit('update:modelValue', current)
  }
}
</script>

<template>
  <div
    class="flex gap-3"
    role="radiogroup"
    aria-label="Seleziona formato partita"
  >
    <button
      v-for="fmt in formats"
      :key="fmt"
      type="button"
      :role="'radio'"
      :aria-checked="modelValue === fmt"
      :class="[
        'flex-1 h-24 rounded-xl flex flex-col items-center justify-center gap-2 border-2 transition-all duration-150',
        'focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2',
        modelValue === fmt
          ? 'bg-teal-100 border-teal-500 text-teal-700 dark:bg-teal-900/20 dark:border-teal-400 dark:text-teal-300'
          : 'bg-neutral-100 dark:bg-neutral-800 border-transparent text-neutral-500 hover:bg-teal-50 dark:hover:bg-teal-900/10 hover:border-teal-200',
      ]"
      @click="emit('update:modelValue', fmt)"
      @keydown="handleKeydown($event, fmt)"
    >
      <!-- Format icons -->
      <svg
        v-if="fmt === '1v1'"
        xmlns="http://www.w3.org/2000/svg"
        class="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
      <svg
        v-else-if="fmt === '2v2'"
        xmlns="http://www.w3.org/2000/svg"
        class="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <svg
        v-else
        xmlns="http://www.w3.org/2000/svg"
        class="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>

      <span class="font-heading text-xl font-semibold">{{ fmt }}</span>
    </button>
  </div>
</template>
