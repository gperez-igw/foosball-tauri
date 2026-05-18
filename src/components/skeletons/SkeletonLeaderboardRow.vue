<script setup lang="ts">
// Skeleton placeholder mimicking LeaderboardRow geometry
</script>

<template>
  <div
    class="flex items-center gap-3 h-16 px-2 animate-pulse motion-reduce:animate-none"
    aria-hidden="true"
  >
    <!-- Rank number -->
    <div class="w-8 h-8 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
    <!-- Avatar -->
    <div class="w-8 h-8 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
    <!-- Name + bar -->
    <div class="flex-1 space-y-1.5">
      <div class="h-4 w-32 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
      <div class="h-1.5 w-full bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
    </div>
    <!-- Win count -->
    <div class="h-5 w-12 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
  </div>
</template>
