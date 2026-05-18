<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import type { MatchType, UserProfile } from '@/api/types'
import { useMatchMutations } from '@/composables/useMatchMutations'
import PlayerSlot from '@/components/PlayerSlot.vue'
import PlayerPicker from '@/components/PlayerPicker.vue'
import ScoreInput from '@/components/ScoreInput.vue'
import PageHeader from '@/components/PageHeader.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { createMatch, addPlayers, submitResult, isCreating } = useMatchMutations()

// Parse and validate format from query
const validFormats: MatchType[] = ['1v1', '2v2', '4v4']
const rawFormat = route.query.format as string
const format = ref<MatchType>(
  validFormats.includes(rawFormat as MatchType) ? (rawFormat as MatchType) : '2v2'
)

// Number of slots per team based on format
const slotsPerTeam = computed(() => {
  if (format.value === '1v1') return 1
  if (format.value === '4v4') return 4
  return 2
})

// Slot state
interface Slot {
  team: 'A' | 'B'
  slot: number
  user: UserProfile | null
}

// Make slots mutable
const slotData = ref<Slot[]>([])

// Initialize slots when format changes
const initSlots = () => {
  slotData.value = []
  for (let i = 1; i <= slotsPerTeam.value; i++) {
    slotData.value.push({ team: 'A', slot: i, user: null })
  }
  for (let i = 1; i <= slotsPerTeam.value; i++) {
    slotData.value.push({ team: 'B', slot: i, user: null })
  }
}

initSlots()

const slotsA = computed(() => slotData.value.filter(s => s.team === 'A'))
const slotsB = computed(() => slotData.value.filter(s => s.team === 'B'))

// Score state
const scoreA = ref<number | null>(null)
const scoreB = ref<number | null>(null)

// Picker state
const showPickerFor = ref<{ team: 'A' | 'B'; slot: number } | null>(null)

// Used user IDs (to exclude from picker)
const usedUserIds = computed(() =>
  slotData.value.filter(s => s.user !== null).map(s => s.user!.id)
)

const hasAtLeastOneSlot = computed(() =>
  slotData.value.some(s => s.user !== null)
)

function openPicker(slot: Slot) {
  if (!slot || isCreating.value) return
  showPickerFor.value = { team: slot.team, slot: slot.slot }
}

function onPlayerSelect(user: UserProfile) {
  if (!showPickerFor.value) return
  const { team, slot } = showPickerFor.value
  const idx = slotData.value.findIndex(s => s.team === team && s.slot === slot)
  if (idx !== -1) {
    slotData.value[idx] = { ...slotData.value[idx], user }
  }
  showPickerFor.value = null
}

async function handleCreate() {
  try {
    // 1. Create match
    const match = await createMatch(format.value)

    // 2. Add players if any slots filled
    const filledSlots = slotData.value.filter(s => s.user !== null)
    if (filledSlots.length > 0) {
      const players = filledSlots.map(s => ({
        userId: s.user!.id,
        team: s.team,
        slot: s.slot,
      }))
      await addPlayers(match.id, players)
    }

    // 3. Submit result if score provided
    if (scoreA.value !== null && scoreB.value !== null) {
      await submitResult(match.id, scoreA.value, scoreB.value)
    }

    // 4. Navigate to match detail
    router.push(`/matches/${match.id}`)
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'Errore',
      detail: err instanceof Error ? err.message : 'Errore durante la creazione. Riprova.',
      life: 0,
    })
  }
}
</script>

<template>
  <div class="px-4 pt-4 pb-4 animate-entry">
    <PageHeader :title="`Partita ${format}`" :showBack="true" />

    <div class="space-y-6 mt-4">
      <!-- Squadra A -->
      <section>
        <h2 class="font-heading text-base font-semibold text-neutral-400 uppercase tracking-wide mb-3">
          Squadra A
        </h2>
        <div class="grid grid-cols-2 gap-3">
          <PlayerSlot
            v-for="s in slotsA"
            :key="`A-${s.slot}`"
            team="A"
            :slot="s.slot"
            :user="s.user"
            :readonly="isCreating"
            @click="openPicker(s)"
          />
        </div>
      </section>

      <!-- Squadra B -->
      <section>
        <h2 class="font-heading text-base font-semibold text-neutral-400 uppercase tracking-wide mb-3">
          Squadra B
        </h2>
        <div class="grid grid-cols-2 gap-3">
          <PlayerSlot
            v-for="s in slotsB"
            :key="`B-${s.slot}`"
            team="B"
            :slot="s.slot"
            :user="s.user"
            :readonly="isCreating"
            @click="openPicker(s)"
          />
        </div>
      </section>

      <!-- Risultato (decision-003: optional score during creation) -->
      <section>
        <h2 class="font-heading text-base font-semibold text-neutral-400 uppercase tracking-wide mb-3">
          Risultato (opzionale)
        </h2>
        <ScoreInput
          v-model:scoreA="scoreA"
          v-model:scoreB="scoreB"
          :optional="true"
          :disabled="isCreating"
        />
      </section>
    </div>

    <p class="text-sm text-neutral-400 mt-4 mb-4">
      Puoi aggiungere giocatori anche dopo
    </p>

    <button
      type="button"
      :disabled="!hasAtLeastOneSlot || isCreating"
      :aria-busy="isCreating"
      class="
        w-full min-h-tap rounded-lg
        bg-teal-500 hover:bg-teal-600 active:bg-teal-700
        text-white font-semibold text-base
        flex items-center justify-center gap-2
        transition-colors duration-150
        focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-500
        disabled:opacity-50 disabled:cursor-not-allowed
        active:scale-[0.97]
      "
      @click="handleCreate"
    >
      <svg
        v-if="isCreating"
        class="w-4 h-4 animate-spin"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
      </svg>
      Crea Partita
    </button>

    <!-- Player Picker -->
    <PlayerPicker
      :visible="!!showPickerFor"
      :excludeUserIds="usedUserIds"
      @select="onPlayerSelect"
      @close="showPickerFor = null"
    />
  </div>
</template>
