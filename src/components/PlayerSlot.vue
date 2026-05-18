<script setup lang="ts">
import { computed } from 'vue'
import type { UserProfile } from '@/api/types'
import Avatar from './Avatar.vue'

interface Props {
  team: 'A' | 'B'
  slot: number
  user: UserProfile | null
  readonly?: boolean
  currentUserId?: number
}

const props = withDefaults(defineProps<Props>(), {
  readonly: false,
  currentUserId: undefined,
})

const emit = defineEmits<{
  click: []
}>()

const isCurrentUser = computed(() =>
  props.user !== null && props.currentUserId !== undefined && props.user.id === props.currentUserId
)

const isFilled = computed(() => props.user !== null)

const ariaLabel = computed(() => {
  if (isFilled.value) {
    return `${props.user!.displayName} — Squadra ${props.team}, Slot ${props.slot}`
  }
  return `Slot vuoto. Premi per aggiungere un giocatore.`
})

function handleClick() {
  if (!props.readonly) emit('click')
}

function handleKeydown(e: KeyboardEvent) {
  if (!props.readonly && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault()
    emit('click')
  }
}
</script>

<template>
  <div
    :class="[
      'flex flex-col items-center justify-center gap-2 rounded-xl min-h-[80px] px-3 py-2 transition-all duration-150',
      // Empty slot styles
      !isFilled && 'border-2 border-dashed border-neutral-200 text-neutral-400',
      !isFilled && !readonly && 'hover:bg-teal-50 dark:hover:bg-teal-900/10 hover:border-teal-300',
      // Filled slot styles
      isFilled && !isCurrentUser && 'bg-neutral-100 dark:bg-neutral-800 border border-neutral-200',
      // Current user highlight
      isFilled && isCurrentUser && 'bg-teal-50 dark:bg-teal-900/20 border-2 border-teal-500',
      // Interactive
      !readonly && 'cursor-pointer',
      !readonly && 'focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2',
      // Disabled
      readonly && isFilled && 'cursor-default',
      readonly && !isFilled && 'opacity-50 cursor-not-allowed',
    ]"
    :role="readonly && isFilled ? 'img' : 'button'"
    :tabindex="readonly ? undefined : 0"
    :aria-label="ariaLabel"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <!-- Empty slot -->
    <template v-if="!isFilled">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="w-6 h-6 text-neutral-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
      </svg>
      <span class="text-xs">Aggiungi</span>
    </template>

    <!-- Filled slot -->
    <template v-else>
      <Avatar
        :userId="user!.id"
        :displayName="user!.displayName"
        size="md"
      />
      <span class="text-xs font-medium text-[var(--color-text-primary)] text-center leading-tight truncate max-w-full">
        {{ user!.displayName }}
      </span>
    </template>
  </div>
</template>
