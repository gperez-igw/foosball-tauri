<script setup lang="ts">
import { computed } from 'vue'
import type { MatchStatus } from '@/api/types'

interface Props {
  status?: MatchStatus
  label?: string
  variant?: 'success' | 'warning' | 'error' | 'neutral' | 'primary'
}

const props = defineProps<Props>()

interface BadgeConfig {
  variant: string
  label: string
  animated?: boolean
}

const statusMap: Record<MatchStatus, BadgeConfig> = {
  draft:                 { variant: 'neutral',  label: 'Bozza' },
  playing:               { variant: 'primary',  label: 'In corso', animated: true },
  awaiting_confirmation: { variant: 'warning',  label: 'Attende conferma' },
  confirmed:             { variant: 'success',  label: 'Confermata' },
  cancelled:             { variant: 'error',    label: 'Annullata' },
}

const resolved = computed<BadgeConfig>(() => {
  if (props.status) return statusMap[props.status]
  return { variant: props.variant ?? 'neutral', label: props.label ?? '' }
})

const variantClasses = computed(() => {
  switch (resolved.value.variant) {
    case 'success': return 'bg-success-100 text-success-500'
    case 'warning': return 'bg-warning-100 text-warning-500'
    case 'error':   return 'bg-error-100 text-error-500'
    case 'primary': return 'bg-teal-100 text-teal-600'
    case 'neutral':
    default:        return 'bg-neutral-200 text-neutral-500'
  }
})

const displayLabel = computed(() => props.label ?? resolved.value.label)
const isAnimated = computed(() => resolved.value.animated && props.status === 'playing')
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 h-6 px-2 py-0.5 rounded-full text-xs font-medium',
      variantClasses,
    ]"
    :aria-label="`Stato: ${displayLabel}`"
  >
    <!-- Animated dot for playing status -->
    <span
      v-if="isAnimated"
      class="w-2 h-2 rounded-full bg-amber-500 animate-pulse motion-reduce:animate-none"
      aria-hidden="true"
    />
    {{ displayLabel }}
  </span>
</template>
