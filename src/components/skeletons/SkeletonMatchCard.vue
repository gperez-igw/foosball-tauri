<script setup lang="ts">
// Skeleton placeholder mimicking MatchCard geometry
</script>

<template>
  <div
    class="
      bg-neutral-100 dark:bg-neutral-800
      rounded-xl p-4 space-y-3
      animate-pulse motion-reduce:animate-none
    "
    aria-hidden="true"
  >
    <!-- Status badge + score area -->
    <div class="flex justify-between items-start">
      <div class="h-6 w-28 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
      <div class="h-8 w-16 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
    </div>
    <!-- Avatar rows -->
    <div class="flex gap-2">
      <div class="w-8 h-8 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
      <div class="w-8 h-8 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
      <div class="ml-4 w-8 h-8 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
      <div class="w-8 h-8 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
    </div>
    <!-- Timestamp -->
    <div class="flex justify-end">
      <div class="h-3 w-20 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
    </div>
  </div>
</template>
