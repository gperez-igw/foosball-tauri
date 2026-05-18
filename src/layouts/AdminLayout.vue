<script setup lang="ts">
// AdminLayout — extends AppLayout with admin badge context
// Admin routes use AppLayout directly; this provides admin context badge
</script>

<template>
  <!-- Admin routes use AppLayout directly via the router.
       This component provides the admin context wrapper for /admin. -->
  <div class="relative">
    <router-view />
  </div>
</template>
