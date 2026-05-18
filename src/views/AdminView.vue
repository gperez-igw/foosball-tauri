<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useAdmin } from '@/composables/useAdmin'
import type { MatchSummary } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import MatchCard from '@/components/MatchCard.vue'
import SkeletonMatchCard from '@/components/skeletons/SkeletonMatchCard.vue'
import AdminOverrideDialog from '@/components/AdminOverrideDialog.vue'
import AdminDeleteDialog from '@/components/AdminDeleteDialog.vue'

const toast = useToast()
const { matches, isLoading, overrideResult, deleteMatch } = useAdmin()

const selectedMatch = ref<MatchSummary | null>(null)
const showOverrideDialog = ref(false)
const showDeleteDialog = ref(false)

function openAdminMenu(match: MatchSummary) {
  selectedMatch.value = match
}

function openOverride(match: MatchSummary) {
  selectedMatch.value = match
  showOverrideDialog.value = true
}

function openDelete(match: MatchSummary) {
  selectedMatch.value = match
  showDeleteDialog.value = true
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

async function handleDelete(matchId: number) {
  try {
    await deleteMatch(matchId)
    showDeleteDialog.value = false
    selectedMatch.value = null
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
    <PageHeader title="Admin" :showBack="false" />

    <!-- Admin badge -->
    <div class="mb-4">
      <StatusBadge variant="primary" label="Pannello Admin" />
    </div>

    <!-- Partite recenti section -->
    <section>
      <h2 class="font-heading text-xl font-semibold text-[var(--color-text-primary)] mb-3">
        Partite recenti
      </h2>

      <!-- Loading -->
      <template v-if="isLoading">
        <div class="space-y-3">
          <SkeletonMatchCard v-for="i in 3" :key="i" />
        </div>
      </template>

      <!-- Loaded (mobile: cards with overflow menu) -->
      <div v-else class="space-y-3 lg:hidden">
        <div
          v-for="match in matches"
          :key="match.id"
          class="relative"
        >
          <MatchCard
            :match="match"
            variant="admin"
            @overflow="openAdminMenu(match)"
          />

          <!-- Overflow menu (shown after tap) -->
          <div
            v-if="selectedMatch?.id === match.id"
            class="
              absolute right-2 top-12 z-10
              bg-white dark:bg-neutral-800
              rounded-xl shadow-lg py-2
              min-w-[200px]
              border border-neutral-200 dark:border-neutral-700
            "
          >
            <button
              type="button"
              class="
                w-full h-12 px-4 flex items-center gap-3 text-left
                text-base text-[var(--color-text-primary)]
                hover:bg-neutral-100 dark:hover:bg-neutral-700
                transition-colors duration-150
              "
              @click="openOverride(match)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Modifica risultato
            </button>
            <button
              type="button"
              class="
                w-full h-12 px-4 flex items-center gap-3 text-left
                text-base text-error-500
                hover:bg-error-100 dark:hover:bg-error-900/20
                transition-colors duration-150
              "
              @click="openDelete(match)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Elimina partita
            </button>
          </div>
        </div>

        <!-- Click-outside to dismiss overflow menu -->
        <div
          v-if="selectedMatch"
          class="fixed inset-0 z-9"
          aria-hidden="true"
          @click="selectedMatch = null"
        />
      </div>

      <!-- Desktop: data table -->
      <div class="hidden lg:block overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-neutral-200 dark:border-neutral-700">
              <th class="text-left py-3 px-4 font-semibold text-neutral-500">ID</th>
              <th class="text-left py-3 px-4 font-semibold text-neutral-500">Tipo</th>
              <th class="text-left py-3 px-4 font-semibold text-neutral-500">Stato</th>
              <th class="text-left py-3 px-4 font-semibold text-neutral-500">Score</th>
              <th class="text-left py-3 px-4 font-semibold text-neutral-500">Data</th>
              <th class="text-right py-3 px-4 font-semibold text-neutral-500">Azioni</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="match in matches"
              :key="match.id"
              class="border-b border-neutral-100 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
            >
              <td class="py-3 px-4 font-mono text-neutral-500">#{{ match.id }}</td>
              <td class="py-3 px-4">{{ match.matchType }}</td>
              <td class="py-3 px-4">
                <StatusBadge :status="match.status" />
              </td>
              <td class="py-3 px-4 tabular-nums">
                {{ match.scoreA !== null ? `${match.scoreA}:${match.scoreB}` : '—' }}
              </td>
              <td class="py-3 px-4 text-neutral-400">
                {{ new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short' }).format(new Date(match.createdAt)) }}
              </td>
              <td class="py-3 px-4">
                <div class="flex justify-end gap-2">
                  <button
                    type="button"
                    class="px-3 py-1.5 text-sm rounded-lg border border-teal-500 text-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-teal-500"
                    @click="openOverride(match)"
                  >
                    Modifica
                  </button>
                  <button
                    type="button"
                    class="px-3 py-1.5 text-sm rounded-lg border border-error-500 text-error-500 hover:bg-error-100 dark:hover:bg-error-900/20 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-error-500"
                    @click="openDelete(match)"
                  >
                    Elimina
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Dialogs -->
    <AdminOverrideDialog
      v-model:visible="showOverrideDialog"
      :match="selectedMatch as any"
      @save="handleOverride"
    />
    <AdminDeleteDialog
      v-model:visible="showDeleteDialog"
      :matchId="selectedMatch?.id ?? null"
      @confirm="handleDelete"
    />
  </div>
</template>
