<script setup lang="ts">
import { onMounted, onActivated, ref, watch } from 'vue'

defineOptions({ name: 'HomeView' })
import { useRouter } from 'vue-router'
import { useGames } from '../composables/useGames'
import { useNotify } from '../composables/useNotify'
import { useFireworks } from '../composables/useFireworks'
import { useDestructiveDialog } from '../composables/useDestructiveDialog'
import { exportCsv } from '../utils/exportCsv'
import { useTags } from '../composables/useTags'
import GameFilters from '../components/GameFilters.vue'
import GameGrid from '../components/GameGrid.vue'
import OnboardingCards from '../components/OnboardingCards.vue'
import AddGameModal from '../components/AddGameModal.vue'
import LogPlayModal from '../components/LogPlayModal.vue'

const router = useRouter()
const { allGames, filteredGames, filters, sort, sortDir, loading, error, fetchGames, clearFilters, hasActiveFilters } = useGames()
const { tags, fetchTags } = useTags()
const { notify } = useNotify()
const { fire: fireFireworks } = useFireworks()
const { confirmDestructive } = useDestructiveDialog()

const showAddModal = ref(false)
const viewMode = ref<'tiles' | 'list'>('tiles')

const showLogPlay = ref(false)

function onGameAdded(gameId: number) {
  showAddModal.value = false
  fireFireworks()
  router.push(`/games/${gameId}`)
}

async function onDeleteGame(id: number) {
  const title = allGames.value.find((g) => g.id === id)?.title
  const confirmed = await confirmDestructive({
    title: 'Delete game',
    message: `Delete ${title ? `"${title}"` : 'this game'} from your collection? This cannot be undone.`,
    confirmLabel: 'Delete',
  })
  if (!confirmed) return
  try {
    const res = await fetch(`/api/games/${id}`, { method: 'DELETE', credentials: 'include' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    fetchGames()
    notify('Game deleted')
  } catch (e) {
    notify(e instanceof Error ? e.message : 'Failed to delete game', 'error')
  }
}

// Re-fetch games when tag filter changes (server-side filter)
watch(() => filters.value.tag, (newVal, oldVal) => {
  if (newVal !== oldVal) fetchGames()
})

onMounted(() => {
  fetchGames()
  fetchTags()
})

onActivated(() => {
  // Refresh data in background when returning to this view
  fetchGames()
})
</script>

<template>
  <main class="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
    <!-- Error state -->
    <div v-if="error" role="alert" class="mb-6 p-4 rounded-lg bg-negative/10 border border-negative/30 text-negative flex items-center justify-between gap-3">
      <span>We couldn't load your games. Check your connection and try again.</span>
      <button class="flex-shrink-0 px-3 py-1.5 rounded-lg border border-negative/40 text-sm font-medium hover:bg-negative/10 transition-colors" @click="fetchGames()">Retry</button>
    </div>

    <!-- Branch 1: Initial loading with no cached games -->
    <div v-if="loading && allGames.length === 0" class="flex justify-center py-20">
      <div class="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
    </div>

    <!-- Branch 2: Truly empty collection — welcome state -->
    <div v-else-if="allGames.length === 0" class="text-center py-20">
      <svg class="w-16 h-16 mx-auto text-text-muted mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
        <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
      <h2 class="text-2xl font-bold text-text-primary mb-2 font-display tracking-tight">Welcome to Pick a Game!</h2>
      <p class="text-text-muted mb-6 font-serif italic">Start building your board game collection</p>
      <button
        class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent hover:bg-accent-light text-white text-sm font-semibold active:scale-[0.97] transition-all shadow-sm hover:shadow-md font-display tracking-wide"
        @click="showAddModal = true"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Add your first game
      </button>
    </div>

    <!-- Branch 3: Normal view (has games) -->
    <template v-else>
      <div class="sticky top-0 z-10 -mx-4 sm:-mx-6 mb-6 bg-surface">
        <GameFilters v-model="filters" :has-active-filters="hasActiveFilters" :tags="tags" @clear="clearFilters">
          <template #actions>
            <button
              class="flex-shrink-0 h-9 w-9 flex items-center justify-center rounded-xl border border-surface-lighter text-text-secondary hover:text-text-primary hover:border-text-muted transition-colors"
              title="Export as CSV"
              aria-label="Export as CSV"
              @click="exportCsv(filteredGames, 'pick-a-game-collection.csv')"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </button>
            <button
              class="flex-shrink-0 h-9 flex items-center gap-1.5 px-3 rounded-xl border border-accent bg-accent hover:bg-accent-light text-white text-sm font-medium active:scale-[0.97] transition-all"
              title="Add game"
              aria-label="Add game"
              @click="showAddModal = true"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span class="hidden sm:inline">Add game</span>
            </button>
          </template>
        </GameFilters>
      </div>

      <OnboardingCards />

      <GameGrid :games="filteredGames" :loading="loading" :total-count="allGames.length" :view-mode="viewMode" :sort="sort" :sort-dir="sortDir" @update:view-mode="viewMode = $event" @update:sort="sort = $event" @update:sort-dir="sortDir = $event" @delete="onDeleteGame" @clear-filters="clearFilters" />
    </template>

    <!-- Add Game Modal -->
    <AddGameModal v-if="showAddModal" @close="showAddModal = false" @added="onGameAdded" />

    <!-- Quick Log Play FAB: sits above the mobile tab bar -->
    <button
      class="fab-play fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 w-14 h-14 rounded-full bg-positive hover:bg-positive/80 text-white flex items-center justify-center active:scale-95 transition-all"
      title="Quick log play"
      aria-label="Quick log play"
      @click="showLogPlay = true"
    >
      <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </button>

    <LogPlayModal v-if="showLogPlay" :games="allGames" @close="showLogPlay = false" />
  </main>
</template>
