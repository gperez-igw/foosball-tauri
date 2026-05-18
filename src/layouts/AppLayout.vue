<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useUIStore } from '@/stores/ui'
import BottomNav from '@/components/BottomNav.vue'
import OfflineBanner from '@/components/OfflineBanner.vue'
import Toast from 'primevue/toast'

const uiStore = useUIStore()
const { isOffline } = storeToRefs(uiStore)
</script>

<template>
  <div class="flex flex-col min-h-screen bg-[var(--color-bg)]">
    <!-- Offline banner — slides in from top -->
    <OfflineBanner v-if="isOffline" />

    <!-- Main content area — padded for bottom nav on mobile -->
    <main
      class="flex-1 overflow-y-auto pb-16 lg:pb-0 lg:pl-60"
      id="main-content"
    >
      <router-view v-slot="{ Component }">
        <transition name="page">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- Bottom navigation — hidden on desktop -->
    <BottomNav class="lg:hidden" />

    <!-- Global Toast portal -->
    <Toast
      :pt="{
        root: 'fixed z-[100]',
        container: 'mb-[80px] lg:mb-6',
        message: 'min-w-72 max-w-sm rounded-xl shadow-lg p-4 flex items-start gap-3',
        content: 'flex-1 flex flex-col gap-1',
        summary: 'font-semibold text-sm',
        detail: 'text-sm',
        closeButton: 'ml-auto min-w-[32px] min-h-[32px] flex items-center justify-center rounded-full hover:bg-black/10 transition-colors',
        closeIcon: 'w-4 h-4',
      }"
    />
  </div>
</template>
