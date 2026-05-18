<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { MatchType } from '@/api/types'
import MatchFormatSelector from '@/components/MatchFormatSelector.vue'
import PageHeader from '@/components/PageHeader.vue'

const router = useRouter()

const selectedFormat = ref<MatchType>('2v2')

function goToPlayers() {
  router.push({
    path: '/matches/new/players',
    query: { format: selectedFormat.value },
  })
}
</script>

<template>
  <div class="px-4 pt-4 pb-4 space-y-6 animate-entry">
    <PageHeader title="Nuova Partita" :showBack="true" />

    <div class="space-y-2">
      <h2 class="font-heading text-2xl font-semibold text-[var(--color-text-primary)]">
        Scegli il formato
      </h2>
      <p class="text-base text-neutral-500">
        Quanti giocatori per squadra?
      </p>
    </div>

    <MatchFormatSelector v-model="selectedFormat" />

    <p class="text-sm text-neutral-400">
      2v2 è il formato più usato
    </p>

    <button
      type="button"
      class="
        w-full min-h-tap rounded-lg
        bg-amber-500 hover:bg-amber-600 active:bg-amber-700
        text-white font-semibold text-base
        flex items-center justify-center gap-2
        transition-colors duration-150
        focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500
        active:scale-[0.97]
      "
      @click="goToPlayers"
    >
      Continua →
    </button>
  </div>
</template>
