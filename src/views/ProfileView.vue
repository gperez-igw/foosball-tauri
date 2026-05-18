<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { useProfile } from '@/composables/useProfile'
import { useAuth } from '@/composables/useAuth'
import type { ThemeMode } from '@/stores/theme'
import PageHeader from '@/components/PageHeader.vue'
import Avatar from '@/components/Avatar.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import SkeletonProfileHeader from '@/components/skeletons/SkeletonProfileHeader.vue'

const toast = useToast()
const auth = useAuthStore()
const { user, isAdmin } = storeToRefs(auth)
const themeStore = useThemeStore()
const { mode } = storeToRefs(themeStore)
const { logout } = useAuth()
const { profile, isLoading, isUpdating, updateProfile } = useProfile()

const displayNameInput = ref('')
const isDirty = ref(false)
const profileNameError = ref<string | null>(null)
const showLogoutDialog = ref(false)

// Initialize form when profile loads
watch(profile, (p) => {
  if (p && !isDirty.value) {
    displayNameInput.value = p.displayName
  }
}, { immediate: true })

watch(displayNameInput, (val) => {
  if (profile.value) {
    isDirty.value = val !== profile.value.displayName
  }
})

const themeLabel = computed(() => {
  if (mode.value === 'dark') return 'Scuro'
  if (mode.value === 'light') return 'Chiaro'
  return 'Sistema'
})

function cycleTheme() {
  const cycle: ThemeMode[] = ['system', 'light', 'dark']
  const idx = cycle.indexOf(mode.value)
  const next = cycle[(idx + 1) % cycle.length]
  themeStore.setMode(next)
}

async function handleSave() {
  const trimmed = displayNameInput.value.trim()
  if (trimmed.length < 2 || trimmed.length > 64) {
    profileNameError.value = 'Il nome deve essere tra 2 e 64 caratteri.'
    return
  }
  profileNameError.value = null

  try {
    await updateProfile(trimmed)
    isDirty.value = false
    toast.add({
      severity: 'success',
      summary: 'Profilo aggiornato',
      detail: 'Le modifiche sono state salvate.',
      life: 4000,
    })
  } catch (err) {
    profileNameError.value = err instanceof Error ? err.message : 'Errore durante il salvataggio.'
  }
}

async function handleLogout() {
  showLogoutDialog.value = false
  await logout()
}
</script>

<template>
  <div class="px-4 pt-4 pb-4 animate-entry">
    <PageHeader title="Profilo" :showBack="false" />

    <!-- Loading skeleton -->
    <template v-if="isLoading && !profile">
      <SkeletonProfileHeader />
      <div class="space-y-4 mt-6 animate-pulse">
        <div class="h-4 w-32 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
        <div class="h-12 bg-neutral-200 dark:bg-neutral-700 rounded-lg"></div>
        <div class="h-12 bg-neutral-200 dark:bg-neutral-700 rounded-lg"></div>
      </div>
    </template>

    <!-- Loaded -->
    <template v-else>
      <!-- Profile header -->
      <div class="flex flex-col items-center gap-2 py-4">
        <Avatar
          v-if="user"
          :userId="user.id"
          :displayName="user.displayName"
          size="lg"
        />
        <h2 class="font-heading text-3xl font-bold text-[var(--color-text-primary)]">
          {{ user?.displayName }}
        </h2>
        <p class="text-neutral-400">{{ user?.email }}</p>
        <StatusBadge
          v-if="isAdmin"
          variant="primary"
          label="Admin"
        />
      </div>

      <!-- Edit profile section -->
      <section class="mt-4 space-y-4">
        <h3 class="font-heading text-xl font-semibold text-neutral-500 uppercase tracking-wide text-sm">
          Modifica profilo
        </h3>

        <div>
          <label
            for="display-name"
            class="block text-sm font-medium text-neutral-600 dark:text-neutral-300 mb-1"
          >
            Nome visualizzato
          </label>
          <input
            id="display-name"
            v-model="displayNameInput"
            type="text"
            :maxlength="255"
            autocomplete="name"
            :class="[
              'w-full h-12 px-4 rounded-lg border text-base text-[var(--color-text-primary)]',
              'bg-transparent placeholder:text-neutral-300',
              'focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent',
              'transition-colors duration-150',
              profileNameError
                ? 'border-error-500 bg-error-100 dark:bg-error-900/20'
                : 'border-neutral-200 dark:border-neutral-700',
            ]"
            aria-label="Nome visualizzato"
          />
          <p v-if="profileNameError" role="alert" class="text-xs text-error-500 mt-1">
            {{ profileNameError }}
          </p>
        </div>

        <button
          type="button"
          :disabled="!isDirty || isUpdating"
          :aria-busy="isUpdating"
          class="
            w-full min-h-tap rounded-lg
            bg-teal-500 hover:bg-teal-600 active:bg-teal-700
            text-white font-semibold text-base
            flex items-center justify-center gap-2
            transition-colors duration-150
            focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
            disabled:opacity-50 disabled:cursor-not-allowed
          "
          @click="handleSave"
        >
          <svg
            v-if="isUpdating"
            class="w-4 h-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          Salva modifiche
        </button>
      </section>

      <!-- Account section -->
      <section class="mt-6 space-y-3">
        <h3 class="font-heading text-xl font-semibold text-neutral-500 uppercase tracking-wide text-sm">
          Account
        </h3>

        <!-- Theme toggle -->
        <div class="flex items-center justify-between min-h-tap px-4 rounded-lg bg-neutral-100 dark:bg-neutral-800">
          <div class="flex items-center gap-3">
            <!-- Sun / Moon icon -->
            <svg
              v-if="mode !== 'dark'"
              xmlns="http://www.w3.org/2000/svg"
              class="w-5 h-5 text-amber-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
            </svg>
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              class="w-5 h-5 text-teal-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
            <span class="text-base text-[var(--color-text-primary)]">Tema</span>
          </div>
          <button
            type="button"
            class="
              px-4 py-1.5 rounded-full text-sm font-semibold
              bg-neutral-200 dark:bg-neutral-700
              text-neutral-600 dark:text-neutral-300
              hover:bg-neutral-300 dark:hover:bg-neutral-600
              transition-colors duration-150
              focus-visible:ring-2 focus-visible:ring-teal-500
            "
            :aria-label="`Tema corrente: ${themeLabel}. Premi per cambiare.`"
            @click="cycleTheme"
          >
            {{ themeLabel }}
          </button>
        </div>

        <!-- Logout button -->
        <button
          type="button"
          class="
            w-full min-h-tap rounded-lg
            border border-error-500 text-error-500
            hover:bg-error-100 dark:hover:bg-error-900/20
            font-semibold text-base
            flex items-center justify-center
            transition-colors duration-150
            focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-error-500
          "
          @click="showLogoutDialog = true"
        >
          Esci dall'account
        </button>
      </section>
    </template>

    <!-- Logout confirmation dialog -->
    <Transition name="backdrop">
      <div
        v-if="showLogoutDialog"
        class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        aria-hidden="true"
        @click="showLogoutDialog = false"
      />
    </Transition>
    <Transition name="dialog">
      <div
        v-if="showLogoutDialog"
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 pointer-events-none"
      >
        <div
          class="w-full max-w-sm rounded-xl shadow-lg bg-white dark:bg-neutral-800 pointer-events-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Conferma logout"
        >
          <div class="px-6 pt-6 pb-4">
            <h2 class="font-heading text-2xl font-semibold text-[var(--color-text-primary)] mb-2">
              Uscire dall'account?
            </h2>
            <p class="text-base text-neutral-500">
              Sei sicuro di voler uscire?
            </p>
          </div>
          <div class="px-6 pb-6 flex gap-3 justify-end">
            <button
              type="button"
              class="min-h-tap px-5 rounded-lg font-semibold text-base text-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-teal-500"
              @click="showLogoutDialog = false"
            >
              Annulla
            </button>
            <button
              type="button"
              class="min-h-tap px-5 rounded-lg font-semibold text-base bg-error-500 hover:bg-red-700 text-white transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-error-500"
              @click="handleLogout"
            >
              Esci
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.backdrop-enter-active, .backdrop-leave-active { transition: opacity 200ms ease-out; }
.backdrop-enter-from, .backdrop-leave-to { opacity: 0; }
.dialog-enter-active { transition: all 200ms ease-out; }
.dialog-leave-active { transition: all 150ms ease-in; }
.dialog-enter-from, .dialog-leave-to { opacity: 0; transform: scale(0.97); }
</style>
