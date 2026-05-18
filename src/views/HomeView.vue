<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useMatches } from '@/composables/useMatches'
import MatchCard from '@/components/MatchCard.vue'
import SkeletonMatchCard from '@/components/skeletons/SkeletonMatchCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import PageHeader from '@/components/PageHeader.vue'

const router = useRouter()

const {
  flatMatches,
  isLoading,
  isError,
  isFetchingNextPage,
  hasNextPage,
  fetchNextPage,
  refetch,
} = useMatches()
</script>

<template>
  <div class="px-4 pt-4 pb-4 space-y-3 animate-entry">
    <PageHeader title="Foosball" :showBack="false" />

    <!-- Loading state -->
    <template v-if="isLoading">
      <SkeletonMatchCard v-for="i in 3" :key="i" />
    </template>

    <!-- Error state -->
    <template v-else-if="isError">
      <EmptyState context="error" @retry="refetch()" />
    </template>

    <!-- Empty state -->
    <template v-else-if="!flatMatches.length">
      <EmptyState context="no-matches" @action="router.push('/matches/new')" />
    </template>

    <!-- Loaded -->
    <template v-else>
      <MatchCard
        v-for="match in flatMatches"
        :key="match.id"
        :match="match"
        @click="router.push(`/matches/${match.id}`)"
      />

      <!-- Load more button -->
      <button
        v-if="hasNextPage"
        type="button"
        :disabled="isFetchingNextPage"
        class="
          w-full min-h-tap rounded-lg
          text-teal-500 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20
          font-semibold text-base
          flex items-center justify-center gap-2
          transition-colors duration-150
          focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
          disabled:opacity-50 disabled:cursor-not-allowed
        "
        @click="fetchNextPage()"
      >
        <svg
          v-if="isFetchingNextPage"
          class="w-4 h-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        Carica altre partite
      </button>
    </template>
  </div>
</template>
