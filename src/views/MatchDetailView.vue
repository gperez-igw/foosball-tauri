<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useMatches } from '@/composables/useMatches'
import { useConfirmations } from '@/composables/useConfirmations'
import { useMatchMutations } from '@/composables/useMatchMutations'
import { useAdmin } from '@/composables/useAdmin'
import { useUsers } from '@/composables/useUsers'
import type { UserProfile } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import QuorumPanel from '@/components/QuorumPanel.vue'
import PlayerSlot from '@/components/PlayerSlot.vue'
import PlayerPicker from '@/components/PlayerPicker.vue'
import ScoreInput from '@/components/ScoreInput.vue'
import AdminOverrideDialog from '@/components/AdminOverrideDialog.vue'
import AdminDeleteDialog from '@/components/AdminDeleteDialog.vue'
import SkeletonMatchCard from '@/components/skeletons/SkeletonMatchCard.vue'
import EmptyState from '@/components/EmptyState.vue'

const route = useRoute()
const toast = useToast()
const auth = useAuthStore()
const { user, isAdmin } = storeToRefs(auth)

const matchId = computed(() => Number(route.params.id))

const { match, isLoading, isError, refetch } = useMatches({ matchId })
const { confirmationStatus } = useConfirmations(matchId)
const { confirmMatch, addPlayers, submitResult, isSubmittingResult } = useMatchMutations()

// Admin
const { overrideResult, deleteMatch } = useAdmin()

// Local state
const showOverrideDialog = ref(false)
const showDeleteDialog = ref(false)
const showPickerFor = ref<{ team: 'A' | 'B'; slot: number } | null>(null)
const scoreA = ref<number | null>(null)
const scoreB = ref<number | null>(null)

const isOwner = computed(() => match.value?.createdBy === user.value?.id)

const canEditSlots = computed(() =>
  isOwner.value &&
  match.value?.status !== 'awaiting_confirmation' &&
  match.value?.status !== 'confirmed' &&
  match.value?.status !== 'cancelled'
)

const canSubmitResult = computed(() =>
  isOwner.value &&
  (match.value?.status === 'playing' || match.value?.status === 'draft')
)

const teamA = computed(() => match.value?.players?.filter(p => p.team === 'A') ?? [])
const teamB = computed(() => match.value?.players?.filter(p => p.team === 'B') ?? [])
const allPlayers = computed(() => match.value?.players ?? [])

// M-4: resolve real player display names from the user cache via useUsers.
// useUsers scans match detail caches; once this match is loaded, its players will be available.
// Fallback: "Giocatore {userId}" is explicit and documented — used only when cache miss occurs
// (e.g. no other match detail has been fetched for this userId yet).
const { data: cachedUsers } = useUsers({ query: ref('') })

function resolveUser(userId: number): UserProfile {
  const found = cachedUsers.value?.find(u => u.id === userId)
  if (found) return found
  // Explicit fallback: userId not in cache (no GET /users endpoint — api.yaml gap, architecture.md §Known Gap)
  return { id: userId, displayName: `Giocatore ${userId}`, email: '', isAdmin: false, createdAt: '' }
}

const formattedDate = computed(() => {
  if (!match.value) return ''
  return new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(match.value.createdAt))
})

async function handleConfirm() {
  if (!match.value) return
  try {
    await confirmMatch(match.value.id)
    toast.add({
      severity: 'success',
      summary: 'Confermato',
      detail: 'Hai confermato il risultato.',
      life: 4000,
    })
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'Errore',
      detail: err instanceof Error ? err.message : 'Errore durante la conferma.',
      life: 0,
    })
  }
}

async function handleSubmitResult() {
  if (!match.value || scoreA.value === null || scoreB.value === null) return
  try {
    await submitResult(match.value.id, scoreA.value, scoreB.value)
    toast.add({
      severity: 'success',
      summary: 'Risultato inviato',
      detail: 'Il risultato è stato registrato.',
      life: 4000,
    })
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'Errore',
      detail: err instanceof Error ? err.message : 'Errore durante l\'invio del risultato.',
      life: 0,
    })
  }
}

function openPicker(team: 'A' | 'B', slot: number) {
  if (!canEditSlots.value) return
  showPickerFor.value = { team, slot }
}

async function onPlayerSelect(userProfile: UserProfile) {
  if (!showPickerFor.value || !match.value) return
  const { team, slot } = showPickerFor.value
  try {
    await addPlayers(match.value.id, [{ userId: userProfile.id, team, slot }])
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'Errore',
      detail: 'Impossibile aggiungere il giocatore.',
      life: 0,
    })
  }
  showPickerFor.value = null
}

async function handleOverride(payload: { matchId: number; scoreA: number; scoreB: number; reason?: string }) {
  try {
    await overrideResult(payload.matchId, payload.scoreA, payload.scoreB, payload.reason)
    showOverrideDialog.value = false
    toast.add({
      severity: 'success',
      summary: 'Risultato modificato',
      detail: 'Il risultato è stato aggiornato.',
      life: 4000,
    })
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'Errore',
      detail: err instanceof Error ? err.message : 'Errore durante la modifica.',
      life: 0,
    })
  }
}

async function handleDelete(id: number) {
  try {
    await deleteMatch(id)
    showDeleteDialog.value = false
    toast.add({
      severity: 'success',
      summary: 'Partita eliminata',
      detail: 'La partita è stata rimossa.',
      life: 4000,
    })
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'Errore',
      detail: err instanceof Error ? err.message : 'Impossibile eliminare la partita.',
      life: 0,
    })
  }
}
</script>

<template>
  <div class="px-4 pt-4 pb-4 animate-entry">

    <!-- Loading state -->
    <template v-if="isLoading">
      <PageHeader title="Partita" :showBack="true" />
      <div class="space-y-4 mt-4">
        <SkeletonMatchCard />
        <SkeletonMatchCard />
      </div>
    </template>

    <!-- Error state -->
    <template v-else-if="isError">
      <PageHeader title="Errore" :showBack="true" />
      <EmptyState context="error" @retry="refetch()" />
    </template>

    <!-- Loaded -->
    <template v-else-if="match">
      <!-- Header with optional admin menu -->
      <PageHeader :title="`Partita #${match.id}`" :showBack="true">
        <template v-if="isAdmin" #action>
          <div class="relative">
            <button
              type="button"
              class="
                w-12 h-12 rounded-full flex items-center justify-center
                text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300
                hover:bg-neutral-100 dark:hover:bg-neutral-800
                transition-colors duration-150
                focus-visible:ring-2 focus-visible:ring-teal-500
              "
              aria-label="Opzioni admin"
              @click="showOverrideDialog = true"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="5" r="1.5"/>
                <circle cx="12" cy="12" r="1.5"/>
                <circle cx="12" cy="19" r="1.5"/>
              </svg>
            </button>
          </div>
        </template>
      </PageHeader>

      <div class="space-y-4 mt-2">
        <!-- Status badge -->
        <StatusBadge :status="match.status" />

        <!-- Score card -->
        <div
          v-if="match.scoreA !== null && match.scoreB !== null"
          class="flex items-center justify-center gap-4 py-4"
          :aria-label="`Risultato: ${match.scoreA} a ${match.scoreB}`"
        >
          <span class="font-heading text-5xl font-bold tabular-nums text-[var(--color-text-primary)]">
            {{ match.scoreA }}
          </span>
          <span class="font-heading text-3xl text-neutral-300 font-bold">:</span>
          <span class="font-heading text-5xl font-bold tabular-nums text-[var(--color-text-primary)]">
            {{ match.scoreB }}
          </span>
        </div>

        <!-- Quorum panel -->
        <QuorumPanel
          v-if="match.status === 'awaiting_confirmation' && confirmationStatus && user"
          :status="confirmationStatus"
          :currentUserId="user.id"
          :matchPlayers="allPlayers"
          @confirm="handleConfirm"
        />

        <!-- Players section -->
        <section>
          <h2 class="text-sm font-semibold text-neutral-400 uppercase tracking-wide mb-3">
            Giocatori
          </h2>

          <div class="space-y-4">
            <div>
              <h3 class="text-xs text-neutral-400 mb-2">Squadra A</h3>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <PlayerSlot
                  v-for="slot in Math.max(teamA.length, match.matchType === '1v1' ? 1 : match.matchType === '4v4' ? 4 : 2)"
                  :key="slot"
                  team="A"
                  :slot="slot"
                  :user="teamA[slot - 1]?.userId ? resolveUser(teamA[slot - 1].userId) : null"
                  :readonly="!canEditSlots"
                  :currentUserId="user?.id"
                  @click="openPicker('A', slot)"
                />
              </div>
            </div>
            <div>
              <h3 class="text-xs text-neutral-400 mb-2">Squadra B</h3>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <PlayerSlot
                  v-for="slot in Math.max(teamB.length, match.matchType === '1v1' ? 1 : match.matchType === '4v4' ? 4 : 2)"
                  :key="slot"
                  team="B"
                  :slot="slot"
                  :user="teamB[slot - 1]?.userId ? resolveUser(teamB[slot - 1].userId) : null"
                  :readonly="!canEditSlots"
                  :currentUserId="user?.id"
                  @click="openPicker('B', slot)"
                />
              </div>
            </div>
          </div>
        </section>

        <!-- Submit result (owner only, draft/playing) -->
        <section v-if="canSubmitResult">
          <h2 class="text-sm font-semibold text-neutral-400 uppercase tracking-wide mb-3">
            Inserisci risultato
          </h2>
          <ScoreInput
            v-model:scoreA="scoreA"
            v-model:scoreB="scoreB"
            :optional="true"
          />
          <button
            type="button"
            :disabled="isSubmittingResult || scoreA === null || scoreB === null"
            :aria-busy="isSubmittingResult"
            class="
              w-full min-h-tap rounded-lg mt-4
              bg-teal-500 hover:bg-teal-600
              text-white font-semibold text-base
              flex items-center justify-center gap-2
              transition-colors duration-150
              focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
              disabled:opacity-50 disabled:cursor-not-allowed
            "
            @click="handleSubmitResult"
          >
            Invia risultato
          </button>
        </section>

        <!-- Metadata -->
        <section class="text-sm text-neutral-400 space-y-1 border-t border-neutral-200 dark:border-neutral-700 pt-4">
          <p>Creata da: <span class="text-[var(--color-text-primary)]">Utente #{{ match.createdBy }}</span></p>
          <p>Il: <time :datetime="match.createdAt" class="text-[var(--color-text-primary)]">{{ formattedDate }}</time></p>
        </section>
      </div>

      <!-- Admin dialogs -->
      <template v-if="isAdmin">
        <AdminOverrideDialog
          v-model:visible="showOverrideDialog"
          :match="match"
          @save="handleOverride"
        />
        <AdminDeleteDialog
          v-model:visible="showDeleteDialog"
          :matchId="match.id"
          @confirm="handleDelete"
        />
      </template>

      <!-- Player picker -->
      <PlayerPicker
        :visible="!!showPickerFor"
        @select="onPlayerSelect"
        @close="showPickerFor = null"
      />
    </template>
  </div>
</template>
