<script setup lang="ts">
// AuthLayout — full-screen centered layout for /login
</script>

<template>
  <div class="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-6 py-8">
    <!-- Mobile: full width; tablet+: card with shadow -->
    <div class="w-full max-w-sm sm:bg-white sm:dark:bg-neutral-800 sm:shadow-lg sm:rounded-2xl sm:p-8">
      <router-view />
    </div>
  </div>
</template>
