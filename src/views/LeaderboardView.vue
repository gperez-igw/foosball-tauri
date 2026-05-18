<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useLeaderboard } from '@/composables/useLeaderboard'
import type { TimeFilter } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import TimeFilterChips from '@/components/TimeFilterChips.vue'
import LeaderboardRow from '@/components/LeaderboardRow.vue'
import SkeletonLeaderboardRow from '@/components/skeletons/SkeletonLeaderboardRow.vue'
import EmptyState from '@/components/EmptyState.vue'

const auth = useAuthStore()
const { user } = storeToRefs(auth)

const {
  activeFilter,
  usersData,
  pairsData,
  isLoadingUsers,
  isLoadingPairs,
  refetch,
} = useLeaderboard()

const activeTab = ref<'users' | 'pairs'>('users')

function setFilter(filter: TimeFilter) {
  activeFilter.value = filter
}

function handleFilterChange(f: TimeFilter) {
  setFilter(f)
}
</script>

<template>
  <div class="px-4 pt-4 pb-4 animate-entry">
    <PageHeader
      title="Classifica"
      :showBack="false"
      actionIcon="refresh"
      actionLabel="Aggiorna classifica"
      @action="refetch()"
    />

    <!-- Tab bar -->
    <div
      role="tablist"
      aria-label="Tipo classifica"
      class="flex border-b border-neutral-200 dark:border-neutral-700 mt-2 mb-3"
    >
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'users'"
        :class="[
          'flex-1 h-12 text-base font-semibold transition-colors duration-150',
          'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500',
          activeTab === 'users'
            ? 'text-teal-500 border-b-2 border-teal-500'
            : 'text-neutral-400 hover:text-teal-400 border-b-2 border-transparent',
        ]"
        @click="activeTab = 'users'"
      >
        Utenti
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'pairs'"
        :class="[
          'flex-1 h-12 text-base font-semibold transition-colors duration-150',
          'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500',
          activeTab === 'pairs'
            ? 'text-teal-500 border-b-2 border-teal-500'
            : 'text-neutral-400 hover:text-teal-400 border-b-2 border-transparent',
        ]"
        @click="activeTab = 'pairs'"
      >
        Coppie
      </button>
    </div>

    <!-- Time filter chips -->
    <TimeFilterChips
      :modelValue="activeFilter"
      class="mb-3"
      @update:modelValue="handleFilterChange"
    />

    <!-- Users tab -->
    <div v-if="activeTab === 'users'" role="tabpanel" aria-label="Classifica utenti">
      <!-- Loading -->
      <template v-if="isLoadingUsers">
        <SkeletonLeaderboardRow v-for="i in 6" :key="i" />
      </template>

      <!-- Empty -->
      <template v-else-if="!usersData.length">
        <EmptyState
          context="leaderboard-empty"
          @action="handleFilterChange('total')"
        />
      </template>

      <!-- Loaded -->
      <div v-else role="list" aria-label="Classifica utenti">
        <LeaderboardRow
          v-for="entry in usersData"
          :key="entry.userId"
          :rank="entry.rank"
          :displayName="entry.displayName"
          :userId="entry.userId"
          :wins="entry.wins"
          :gamesPlayed="null"
          :winRate="null"
          :isCurrentUser="entry.userId === user?.id"
          :maxWins="usersData[0]?.wins ?? 1"
        />
      </div>
    </div>

    <!-- Pairs tab -->
    <div v-else role="tabpanel" aria-label="Classifica coppie">
      <!-- Loading -->
      <template v-if="isLoadingPairs">
        <SkeletonLeaderboardRow v-for="i in 6" :key="i" />
      </template>

      <!-- Empty -->
      <template v-else-if="!pairsData.length">
        <EmptyState
          context="leaderboard-empty"
          @action="handleFilterChange('total')"
        />
      </template>

      <!-- Loaded -->
      <div v-else role="list" aria-label="Classifica coppie">
        <LeaderboardRow
          v-for="entry in pairsData"
          :key="`${entry.userA.userId}-${entry.userB.userId}`"
          :rank="entry.rank"
          :displayName="`${entry.userA.displayName} & ${entry.userB.displayName}`"
          :avatarUserIds="[entry.userA.userId, entry.userB.userId]"
          :wins="entry.wins"
          :gamesPlayed="null"
          :winRate="null"
          :isCurrentUser="entry.userA.userId === user?.id || entry.userB.userId === user?.id"
          :maxWins="pairsData[0]?.wins ?? 1"
        />
      </div>
    </div>
  </div>
</template>
