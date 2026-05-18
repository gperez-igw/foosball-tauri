<script setup lang="ts">
import type { TimeFilter } from '@/api/types'

interface Props {
  modelValue: TimeFilter
}

defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: TimeFilter]
}>()

const chips: { value: TimeFilter; label: string }[] = [
  { value: 'week',  label: 'Settimana' },
  { value: 'month', label: 'Mese' },
  { value: 'year',  label: 'Anno' },
  { value: 'total', label: 'Sempre' },
]

function handleKeydown(e: KeyboardEvent, current: TimeFilter) {
  const idx = chips.findIndex(c => c.value === current)
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault()
    emit('update:modelValue', chips[(idx + 1) % chips.length].value)
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault()
    emit('update:modelValue', chips[(idx - 1 + chips.length) % chips.length].value)
  }
}
</script>

<template>
  <div
    class="flex gap-2 flex-wrap"
    role="radiogroup"
    aria-label="Filtra per periodo"
  >
    <button
      v-for="chip in chips"
      :key="chip.value"
      type="button"
      role="radio"
      :aria-checked="modelValue === chip.value"
      :class="[
        'h-9 px-3 rounded-full text-sm font-medium transition-colors duration-150',
        'focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2',
        modelValue === chip.value
          ? 'bg-teal-500 text-white'
          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 border border-neutral-200 dark:border-neutral-700 hover:bg-teal-100 dark:hover:bg-teal-900/20 hover:text-teal-600',
      ]"
      @click="emit('update:modelValue', chip.value)"
      @keydown="handleKeydown($event, chip.value)"
    >
      {{ chip.label }}
    </button>
  </div>
</template>
