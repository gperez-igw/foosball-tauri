/**
 * useNetwork composable
 * Listens to browser online/offline events and updates UIStore.isOffline
 * Called once in App.vue on mount.
 * Reference: architecture.md §Offline Handling, ui-components.md §useNetwork.ts
 */
import { computed, onMounted, onUnmounted } from 'vue'
import { useUIStore } from '@/stores/ui'

export function useNetwork() {
  const uiStore = useUIStore()

  function handleOnline(): void {
    uiStore.setOffline(false)
  }

  function handleOffline(): void {
    uiStore.setOffline(true)
  }

  onMounted(() => {
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    // Sync current state in case mount happens while offline
    uiStore.setOffline(!window.navigator.onLine)
  })

  onUnmounted(() => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  })

  return {
    isOffline: computed(() => uiStore.isOffline),
  }
}
