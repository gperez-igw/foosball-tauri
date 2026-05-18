<script setup lang="ts">
import { computed } from 'vue'
import Avatar from './Avatar.vue'

interface Props {
  rank: number
  displayName: string
  userId?: number
  avatarUserIds?: number[]
  wins: number
  gamesPlayed?: number | null
  winRate?: number | null
  isCurrentUser?: boolean
  maxWins: number
}

const props = withDefaults(defineProps<Props>(), {
  userId: undefined,
  avatarUserIds: undefined,
  gamesPlayed: null,
  winRate: null,
  isCurrentUser: false,
})

const rankColorClass = computed(() => {
  if (props.rank === 1) return 'text-teal-500'
  if (props.rank === 2) return 'text-teal-400'
  if (props.rank === 3) return 'text-teal-300'
  return 'text-neutral-300'
})

const barWidth = computed(() => {
  if (props.maxWins === 0) return 0
  return Math.round((props.wins / props.maxWins) * 100)
})

const ariaLabel = computed(() =>
  `Posizione ${props.rank}. ${props.displayName}. ${props.wins} vittorie.`
)
</script>

<template>
  <div
    :class="[
      'flex items-center gap-3 h-16 px-2 rounded-lg transition-colors duration-150',
      isCurrentUser
        ? 'bg-teal-50 dark:bg-teal-900/20 font-semibold'
        : 'hover:bg-neutral-100 dark:hover:bg-neutral-800',
    ]"
    role="listitem"
    :aria-label="ariaLabel"
  >
    <!-- Rank number -->
    <span
      :class="[
        'font-heading text-3xl font-bold tabular-nums w-8 text-center shrink-0',
        rankColorClass,
      ]"
    >
      {{ rank }}
    </span>

    <!-- Single user avatar -->
    <template v-if="userId !== undefined">
      <Avatar
        :userId="userId"
        :displayName="displayName"
        size="sm"
      />
    </template>

    <!-- Pair avatars -->
    <template v-else-if="avatarUserIds && avatarUserIds.length > 0">
      <div class="flex -space-x-2">
        <Avatar
          v-for="(uid, i) in avatarUserIds"
          :key="uid"
          :userId="uid"
          :displayName="`${displayName.split(' & ')[i] ?? displayName}`"
          size="sm"
        />
      </div>
    </template>

    <!-- Display name + bar -->
    <div class="flex-1 min-w-0 space-y-1">
      <span class="block text-base text-[var(--color-text-primary)] truncate">{{ displayName }}</span>
      <!-- Win rate bar -->
      <div class="h-1.5 rounded-full bg-teal-500/20">
        <div
          class="h-full bg-teal-500 rounded-full transition-all duration-500"
          :style="{ width: `${barWidth}%` }"
        />
      </div>
    </div>

    <!-- Metrics (3 per decision-003) -->
    <div class="flex flex-col items-end gap-0.5 shrink-0">
      <span class="font-semibold text-xl tabular-nums text-[var(--color-text-primary)]">
        {{ wins }} vinte
      </span>
      <!-- gamesPlayed — nullable (decision-005) -->
      <span
        class="text-xs text-neutral-400"
        v-tooltip="gamesPlayed === null || gamesPlayed === undefined ? 'Dato non disponibile' : undefined"
      >
        {{ gamesPlayed !== null && gamesPlayed !== undefined ? `${gamesPlayed} partite` : '--' }}
      </span>
      <!-- winRate — nullable (decision-005) -->
      <span
        class="text-xs text-neutral-400"
        v-tooltip="winRate === null || winRate === undefined ? 'Dato non disponibile' : undefined"
      >
        {{ winRate !== null && winRate !== undefined ? `${(winRate * 100).toFixed(0)}%` : '--' }}
      </span>
    </div>
  </div>
</template>
