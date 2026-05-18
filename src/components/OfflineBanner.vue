<script setup lang="ts">
// Offline banner — reads directly from UIStore (no props needed)
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    class="
      h-10 px-4
      flex items-center gap-2
      bg-warning-100 text-warning-500
      border-b border-warning-500
      text-sm font-medium
    "
  >
    <!-- Warning icon -->
    <svg
      xmlns="http://www.w3.org/2000/svg"
      class="w-4 h-4 shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
    Sei offline. Alcune funzioni non sono disponibili.
  </div>
</template>
