<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  userId: number
  displayName: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  confirmed?: boolean
  pending?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'sm',
  confirmed: false,
  pending: false,
})

// Deterministic color from userId — hsl((userId * 47) % 360, 65%, 55%)
const bgColor = computed(() => {
  const hue = (props.userId * 47) % 360
  return `hsl(${hue}, 65%, 55%)`
})

// Initials: first letter of first word + first letter of second word
const initials = computed(() => {
  const parts = props.displayName.trim().split(/\s+/)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return parts[0]?.[0]?.toUpperCase() ?? '?'
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'xs': return 'w-6 h-6 text-[10px]'
    case 'sm': return 'w-8 h-8 text-xs'
    case 'md': return 'w-12 h-12 text-base'
    case 'lg': return 'w-16 h-16 text-xl'
  }
})

const ringClasses = computed(() => {
  if (props.confirmed) return 'ring-2 ring-success-500 ring-offset-1'
  if (props.pending)   return 'ring-2 ring-neutral-300 ring-offset-1'
  return ''
})
</script>

<template>
  <div
    :class="[
      'inline-flex items-center justify-center rounded-full font-heading font-bold text-white select-none shrink-0',
      sizeClasses,
      ringClasses,
    ]"
    :style="{ backgroundColor: bgColor }"
    role="img"
    :aria-label="`${displayName} — avatar`"
  >
    {{ initials }}
  </div>
</template>
