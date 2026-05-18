<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import type { UserProfile } from '@/api/types'
import { useUsers } from '@/composables/useUsers'
import Avatar from './Avatar.vue'
import EmptyState from './EmptyState.vue'
import SkeletonLeaderboardRow from './skeletons/SkeletonLeaderboardRow.vue'

interface Props {
  visible: boolean
  excludeUserIds?: number[]
}

const props = withDefaults(defineProps<Props>(), {
  excludeUserIds: () => [],
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  select: [user: UserProfile]
  close: []
}>()

const query = ref('')

// Debounce the query
const debouncedQuery = ref('')
let debounceTimer: ReturnType<typeof setTimeout>

watch(query, (val) => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    debouncedQuery.value = val
  }, 300)
})

const { data: usersData, isLoading } = useUsers({ query: debouncedQuery })

const filteredUsers = computed(() =>
  usersData.value?.filter(u => !props.excludeUserIds.includes(u.id)) ?? []
)

function onSelect(user: UserProfile) {
  emit('select', user)
  emit('update:visible', false)
  emit('close')
}

function handleClose() {
  query.value = ''
  emit('update:visible', false)
  emit('close')
}

// Reset query when dialog opens
watch(() => props.visible, (val) => {
  if (val) query.value = ''
})

// C-2: clear pending debounce timer on unmount to avoid updating stale reactive state
onUnmounted(() => clearTimeout(debounceTimer))

// Trap focus
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    handleClose()
  }
}
</script>

<template>
  <!-- Backdrop -->
  <Transition name="backdrop">
    <div
      v-if="visible"
      class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      aria-hidden="true"
      @click="handleClose"
    />
  </Transition>

  <!-- Bottom sheet -->
  <Transition name="sheet">
    <div
      v-if="visible"
      class="
        fixed bottom-0 left-0 right-0 z-50
        bg-[var(--color-surface-raised)]
        rounded-t-xl shadow-lg
        max-h-[70vh] flex flex-col
      "
      role="dialog"
      aria-label="Seleziona giocatore"
      aria-modal="true"
      @keydown="handleKeydown"
    >
      <!-- Handle bar -->
      <div class="flex justify-center pt-3 pb-2" aria-hidden="true">
        <div class="w-8 h-1 rounded-full bg-neutral-300" />
      </div>

      <!-- Header -->
      <div class="flex items-center gap-3 px-4 pb-3">
        <div class="relative flex-1">
          <input
            v-model="query"
            type="search"
            class="
              w-full h-12 pl-10 pr-4 rounded-xl
              border border-neutral-200 dark:border-neutral-700
              bg-neutral-50 dark:bg-neutral-800
              text-base text-[var(--color-text-primary)]
              placeholder:text-neutral-300
              focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent
              transition-colors duration-150
            "
            placeholder="Cerca giocatore..."
            aria-label="Cerca per nome"
            autofocus
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <button
          type="button"
          class="
            w-10 h-10 rounded-full flex items-center justify-center
            text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300
            hover:bg-neutral-100 dark:hover:bg-neutral-800
            transition-colors duration-150
            focus-visible:ring-2 focus-visible:ring-teal-500
          "
          aria-label="Chiudi"
          @click="handleClose"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- List -->
      <div class="overflow-y-auto flex-1 pb-[env(safe-area-inset-bottom)]" role="listbox" aria-label="Risultati ricerca">
        <!-- Loading -->
        <template v-if="isLoading">
          <SkeletonLeaderboardRow v-for="i in 4" :key="i" />
        </template>

        <!-- Empty -->
        <template v-else-if="filteredUsers.length === 0">
          <EmptyState
            context="no-results"
            :query="debouncedQuery"
            @action="query = ''"
          />
        </template>

        <!-- Results -->
        <template v-else>
          <button
            v-for="user in filteredUsers"
            :key="user.id"
            type="button"
            class="
              w-full h-16 px-4 flex items-center gap-3
              cursor-pointer
              hover:bg-neutral-100 dark:hover:bg-neutral-800
              active:bg-teal-50 dark:active:bg-teal-900/20
              transition-colors duration-150
              focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-teal-500
            "
            role="option"
            :aria-selected="false"
            @click="onSelect(user)"
          >
            <Avatar :userId="user.id" :displayName="user.displayName" size="sm" />
            <span class="text-base font-medium text-[var(--color-text-primary)]">{{ user.displayName }}</span>
          </button>
        </template>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.backdrop-enter-active,
.backdrop-leave-active {
  transition: opacity 200ms ease-out;
}
.backdrop-enter-from,
.backdrop-leave-to {
  opacity: 0;
}

.sheet-enter-active {
  transition: transform 300ms ease-out;
}
.sheet-leave-active {
  transition: transform 200ms ease-in;
}
.sheet-enter-from,
.sheet-leave-to {
  transform: translateY(100%);
}
</style>
