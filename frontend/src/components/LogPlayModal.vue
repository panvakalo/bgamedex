<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDialogA11y } from '../composables/useDialogA11y'
import { useNotify } from '../composables/useNotify'
import { usePlayLog } from '../composables/usePlayLog'
import type { Game } from '../types/game'
import DatePicker from './DatePicker.vue'

const props = defineProps<{ games: Game[] }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const { logPlay } = usePlayLog()
const { notify } = useNotify()

const dialogRef = ref<HTMLElement | null>(null)
useDialogA11y(dialogRef, () => emit('close'))

const search = ref('')
const selected = ref<Game | null>(null)
const date = ref(new Date().toISOString().slice(0, 10))
const logging = ref(false)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return q ? props.games.filter((g) => g.title.toLowerCase().includes(q)) : props.games
})

async function submit() {
  if (!selected.value) return
  logging.value = true
  try {
    await logPlay(selected.value.id, date.value)
    emit('close')
    notify('Play logged!')
  } catch (e) {
    notify(e instanceof Error ? e.message : 'Failed to log play', 'error')
  } finally {
    logging.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div ref="dialogRef" class="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="log-play-title">
      <div class="absolute inset-0 bg-black/60 animate-backdrop-in" @click="emit('close')" />
      <div class="relative bg-surface rounded-2xl border border-surface-lighter p-6 w-full max-w-md animate-modal-in" style="box-shadow: var(--shadow-modal)">
        <h3 id="log-play-title" class="text-lg font-semibold text-text-primary mb-4">Log a Play</h3>

        <div v-if="!selected">
          <input
            v-model="search"
            type="text"
            aria-label="Search your games"
            placeholder="Search your games..."
            class="w-full px-3 py-2 rounded-lg bg-surface border border-surface-lighter text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 mb-3"
          />
          <div class="max-h-60 overflow-y-auto space-y-1">
            <button
              v-for="g in filtered"
              :key="g.id"
              class="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-lighter transition-colors text-left"
              @click="selected = g"
            >
              <img v-if="g.image_url" :src="g.image_url" alt="" class="w-10 h-10 rounded object-cover flex-shrink-0" />
              <div v-else class="w-10 h-10 rounded bg-surface-lighter flex-shrink-0" />
              <span class="text-sm text-text-primary truncate">{{ g.title }}</span>
            </button>
            <p v-if="filtered.length === 0" class="text-sm text-text-muted text-center py-4">No games found</p>
          </div>
        </div>

        <div v-else>
          <div class="flex items-center gap-3 mb-4 p-3 rounded-lg bg-surface">
            <img v-if="selected.image_url" :src="selected.image_url" alt="" class="w-12 h-12 rounded object-cover flex-shrink-0" />
            <div v-else class="w-12 h-12 rounded bg-surface-lighter flex-shrink-0" />
            <span class="font-medium text-text-primary">{{ selected.title }}</span>
            <button class="ml-auto text-text-muted hover:text-text-primary text-sm" @click="selected = null">Change</button>
          </div>
          <label class="block text-sm text-text-secondary mb-2">Date</label>
          <DatePicker v-model="date" class="mb-4" />
          <div class="flex justify-end gap-3">
            <button class="px-4 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary transition-colors" @click="emit('close')">Cancel</button>
            <button
              :disabled="logging"
              class="px-4 py-2 rounded-xl text-sm font-medium bg-positive text-white hover:bg-positive/80 active:scale-[0.97] transition-all disabled:opacity-50"
              @click="submit"
            >
              {{ logging ? 'Logging...' : 'Log Play' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
