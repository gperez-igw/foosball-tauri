<script setup lang="ts">
import { computed } from 'vue'
import type { ConfirmationStatus, MatchPlayer } from '@/api/types'
import Avatar from './Avatar.vue'
import StatusBadge from './StatusBadge.vue'

interface Props {
  status: ConfirmationStatus
  currentUserId: number
  matchPlayers: MatchPlayer[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  confirm: []
}>()

const confirmedUserIds = computed(() =>
  props.status.confirmations.map(c => c.userId)
)

const hasCurrentUserConfirmed = computed(() =>
  confirmedUserIds.value.includes(props.currentUserId)
)

const currentUserIsPlayer = computed(() =>
  props.matchPlayers.some(p => p.userId === props.currentUserId)
)

const progressPct = computed(() =>
  props.status.quorumRequired > 0
    ? Math.round((props.status.confirmedCount / props.status.quorumRequired) * 100)
    : 0
)

// Get a display name for a player by userId (fallback to user ID string)
function getDisplayName(userId: number): string {
  return `Giocatore ${userId}`
}
</script>

<template>
  <div class="p-5 rounded-xl bg-neutral-100 dark:bg-neutral-800 space-y-4">
    <!-- Progress label -->
    <p class="text-sm font-medium text-[var(--color-text-primary)]">
      Conferme: {{ status.confirmedCount }} di {{ status.quorumRequired }} richieste
    </p>

    <!-- Progress bar -->
    <div
      class="h-2 rounded-full bg-neutral-200 dark:bg-neutral-700"
      role="progressbar"
      :aria-valuenow="status.confirmedCount"
      :aria-valuemax="status.quorumRequired"
      :aria-valuemin="0"
      :aria-label="`Stato conferme: ${status.confirmedCount} su ${status.quorumRequired}`"
    >
      <div
        class="h-full bg-teal-500 rounded-full transition-all duration-500 motion-reduce:transition-none"
        :style="{ width: `${progressPct}%` }"
      />
    </div>

    <!-- Avatar row -->
    <div class="flex items-center gap-3 flex-wrap">
      <div
        v-for="player in matchPlayers"
        :key="player.userId"
        class="flex flex-col items-center gap-1"
      >
        <Avatar
          :userId="player.userId"
          :displayName="getDisplayName(player.userId)"
          size="xs"
          :confirmed="confirmedUserIds.includes(player.userId)"
          :pending="!confirmedUserIds.includes(player.userId)"
        />
        <span class="text-[10px] text-neutral-400">
          {{ confirmedUserIds.includes(player.userId) ? '✓' : '…' }}
        </span>
      </div>
    </div>

    <!-- Confirm button (only if current user is a player and hasn't confirmed) -->
    <button
      v-if="currentUserIsPlayer && !hasCurrentUserConfirmed"
      type="button"
      class="
        w-full min-h-tap rounded-lg
        bg-amber-500 hover:bg-amber-600 active:bg-amber-700
        text-white font-semibold text-base
        transition-colors duration-150
        focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500
        active:scale-[0.97]
      "
      @click="emit('confirm')"
    >
      Conferma Risultato
    </button>

    <!-- Already confirmed badge -->
    <StatusBadge
      v-else-if="hasCurrentUserConfirmed && !status.quorumReached"
      variant="success"
      label="Hai confermato"
    />

    <!-- Quorum reached badge -->
    <StatusBadge
      v-if="status.quorumReached"
      variant="success"
      label="Quorum raggiunto"
    />
  </div>
</template>
