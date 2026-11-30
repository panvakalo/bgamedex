<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GameFilters } from '../types/game'
import type { TagWithCount } from '../composables/useTags'

const filters = defineModel<GameFilters>({ required: true })

defineEmits<{ (e: 'clear'): void }>()

defineProps<{ hasActiveFilters: boolean; tags: TagWithCount[] }>()

// Search is always visible, so the badge counts only what's inside the panel
const panelFilterCount = computed(() => {
  const f = filters.value
  return [f.players, f.duration, f.tag, f.isCardGame, f.isCooperative, f.playsInTeams, f.supportsCampaign].filter((v) => v !== null).length
})

const showFilters = ref(false)

interface TriStateToggle {
  key: keyof Pick<GameFilters, 'isCardGame' | 'isCooperative' | 'playsInTeams' | 'supportsCampaign'>
  label: string
}

const toggles: TriStateToggle[] = [
  { key: 'isCardGame', label: 'Cards' },
  { key: 'isCooperative', label: 'Co-op' },
  { key: 'playsInTeams', label: 'Teams' },
  { key: 'supportsCampaign', label: 'Campaign' },
]

function cycleTriState(key: TriStateToggle['key']) {
  const current = filters.value[key]
  if (current === null) filters.value[key] = true
  else if (current === true) filters.value[key] = false
  else filters.value[key] = null
}

function triStateClass(value: boolean | null): string {
  if (value === true) return 'bg-positive/20 text-positive border-positive/40'
  if (value === false) return 'bg-negative/20 text-negative border-negative/40'
  return 'bg-surface-lighter/50 text-text-muted border-surface-lighter hover:border-text-muted'
}

function triStateMark(value: boolean | null): string {
  if (value === true) return '✓'
  if (value === false) return '✕'
  return ''
}

function triStateLabel(label: string, value: boolean | null): string {
  if (value === true) return `${label}: included. Press to exclude`
  if (value === false) return `${label}: excluded. Press to clear`
  return `${label}: any. Press to include`
}

function parseNumInput(e: Event): number | null {
  const raw = (e.target as HTMLInputElement).value.replace(/\D/g, '')
  ;(e.target as HTMLInputElement).value = raw
  return raw ? Number(raw) : null
}
</script>

<template>
  <div>
    <!-- Top row: filter toggle + actions -->
    <div class="flex items-center gap-3 px-4 py-2.5 rounded-xl">
      <!-- Filter toggle button -->
      <button
        class="flex-shrink-0 relative h-9 flex items-center gap-1.5 px-3 rounded-lg border border-surface-lighter text-text-muted hover:text-text-primary hover:border-text-muted transition-colors"
        title="Toggle filters"
        aria-label="Toggle filters"
        :aria-expanded="showFilters"
        @click="showFilters = !showFilters"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
        </svg>
        <span class="text-sm hidden sm:inline">Filters</span>
        <span
          v-if="panelFilterCount > 0"
          class="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-accent text-white text-xs font-bold leading-none"
          :aria-label="`${panelFilterCount} active filters`"
        >{{ panelFilterCount }}</span>
      </button>

      <div class="relative flex-1 min-w-0">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          v-model="filters.search"
          type="search"
          aria-label="Search games by name"
          placeholder="Search games..."
          class="w-full h-9 pl-9 pr-3 rounded-xl bg-surface-light/80 border border-surface-lighter text-text-primary placeholder-text-muted focus:outline-none focus:border-accent transition-colors text-sm shadow-inner"
        />
      </div>

      <!-- Actions slot (e.g. Add button) -->
      <slot name="actions" />
    </div>

    <!-- Expanded filters panel -->
    <div
      v-if="showFilters"
      class="mt-3 p-3 rounded-xl glass-surface animate-panel-down space-y-3"
    >
      <!-- Filters row -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- Players -->
        <div class="flex items-center gap-1.5">
          <label class="text-xs font-medium text-text-secondary uppercase tracking-wider">Players</label>
          <input
            :value="filters.players ?? ''"
            aria-label="Number of players"
            type="text"
            inputmode="numeric"
            placeholder="Any"
            class="w-16 h-9 px-2 rounded-lg bg-surface-lighter border border-surface-lighter text-text-primary placeholder-text-muted focus:outline-none focus:border-accent transition-colors text-sm text-center"
            @input="filters.players = parseNumInput($event)"
          />
        </div>

        <!-- Duration -->
        <div class="flex items-center gap-1.5">
          <label class="text-xs font-medium text-text-secondary uppercase tracking-wider">Time</label>
          <input
            :value="filters.duration ?? ''"
            aria-label="Maximum play time in minutes"
            type="text"
            inputmode="numeric"
            placeholder="Any"
            class="w-16 h-9 px-2 rounded-lg bg-surface-lighter border border-surface-lighter text-text-primary placeholder-text-muted focus:outline-none focus:border-accent transition-colors text-sm text-center"
            @input="filters.duration = parseNumInput($event)"
          />
        </div>

        <!-- Tag -->
        <div v-if="tags.length" class="flex items-center gap-1.5">
          <label class="text-xs font-medium text-text-secondary uppercase tracking-wider">Tag</label>
          <select
            :value="filters.tag ?? ''"
            aria-label="Filter by tag"
            class="h-9 px-2 pr-7 rounded-lg bg-surface-lighter border border-surface-lighter text-text-primary text-sm focus:outline-none focus:border-accent transition-colors appearance-none cursor-pointer"
            style="background-image: url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E&quot;); background-repeat: no-repeat; background-position: right 0.5rem center;"
            @change="filters.tag = Number(($event.target as HTMLSelectElement).value) || null"
          >
            <option value="">Any</option>
            <option v-for="tag in tags" :key="tag.id" :value="tag.id">{{ tag.name }}</option>
          </select>
        </div>

        <!-- Tri-state toggles -->
        <button
          v-for="toggle in toggles"
          :key="toggle.key"
          :class="[
            'h-9 px-2.5 rounded-lg border text-sm font-medium transition-all cursor-pointer select-none whitespace-nowrap flex items-center gap-1.5',
            triStateClass(filters[toggle.key]),
          ]"
          :style="filters[toggle.key] === true ? { background: 'rgba(22,163,74,0.25)' } : undefined"
          :aria-label="triStateLabel(toggle.label, filters[toggle.key])"
          :aria-pressed="filters[toggle.key] === null ? 'false' : filters[toggle.key] === true ? 'true' : 'mixed'"
          @click="cycleTriState(toggle.key)"
        >
          <span v-if="filters[toggle.key] !== null" class="font-bold" aria-hidden="true">{{ triStateMark(filters[toggle.key]) }}</span>
          <span :class="filters[toggle.key] === false && 'line-through'">{{ toggle.label }}</span>
        </button>

        <!-- Clear -->
        <button
          v-if="hasActiveFilters"
          class="h-9 px-3 rounded-lg border border-surface-lighter text-text-muted text-sm hover:text-text-primary hover:border-text-muted transition-all cursor-pointer"
          @click="$emit('clear')"
        >
          Clear all
        </button>
      </div>
      <p class="text-xs text-text-muted">Tap a chip to cycle: ✓ include → ✕ exclude → off.</p>
    </div>
  </div>
</template>
