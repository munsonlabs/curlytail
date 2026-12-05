<script setup lang="ts">
import { computed, ref } from 'vue'
import { clashWith, keysFromEvent, sameKeys } from '../../../composables/useKeyBindings'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseKbd from '../../base/BaseKbd/BaseKbd.vue'
import type { KeyBindings, ShortcutItem } from '../../../types/keys'
import type { ShortcutsSheetUi } from './scripts/ShortcutsSheet.types'

const props = withDefaults(
  defineProps<{
    item: ShortcutItem
    bindings: KeyBindings
    rebindable?: boolean
    shortcuts?: ShortcutItem[]
    ui?: ShortcutsSheetUi
  }>(),
  {
    shortcuts: () => [],
  },
)
const labels = useLabels()

const recording = ref(false)
const recorder = ref<HTMLElement>()
const clash = ref<{ keys: string[]; label: string }>()
const keys = computed(() => props.bindings.keysOf(props.item))
const rebound = computed(() => props.bindings.isRebound(props.item.id))
const named = computed(() => ({ shortcut: props.item.label }))

function startRecording() {
  if (recording.value) return
  recording.value = true
  clash.value = undefined
  // Safari doesn't focus a button clicked, and the keys are heard on it.
  recorder.value?.focus()
}

function stopRecording() {
  recording.value = false
  clash.value = undefined
}

function hear(event: KeyboardEvent) {
  // Tab leaves, as anywhere else, and leaving stops it.
  if (!recording.value || event.key === 'Tab') return
  // Neither the dialog (Escape) nor the editor's own shortcuts hear what's pressed here.
  event.preventDefault()
  event.stopPropagation()
  if (event.key === 'Escape') return stopRecording()
  const pressed = keysFromEvent(event)
  if (!pressed) return
  const other = clashWith(pressed, props.shortcuts, props.item.id)
  if (other) {
    clash.value = { keys: pressed, label: other.label }
    return
  }
  if (sameKeys(pressed, props.item.keys)) props.bindings.reset(props.item.id!)
  else props.bindings.rebind(props.item.id!, pressed)
  stopRecording()
}
</script>

<template>
  <div data-slot="item" :class="['shortcuts-sheet-item', ui?.item]">
    <p class="shortcuts-sheet-line">
      <span data-slot="itemLabel" :class="['shortcuts-sheet-label', ui?.itemLabel]">{{ item.label }}</span>
      <span class="shortcuts-sheet-actions">
        <BaseButton
          v-if="rebindable && rebound && !recording"
          icon="i-lucide-rotate-ccw"
          size="xs"
          color="neutral"
          variant="ghost"
          :aria-label="fillLabel(labels.shortcutsSheetReset, named)"
          @click="bindings.reset(item.id!)"
        />
        <button
          v-if="rebindable"
          ref="recorder"
          type="button"
          data-slot="record"
          :class="['shortcuts-sheet-record', ui?.record]"
          :data-recording="recording || undefined"
          @click="startRecording"
          @keydown="hear"
          @blur="stopRecording"
        >
          <!-- Named by what it does, then what it shows, so a name spoken matches the keys seen. -->
          <span class="shortcuts-sheet-unseen">{{ fillLabel(recording ? labels.shortcutsSheetRecording : labels.shortcutsSheetChange, named) }}</span>
          <span v-if="recording" class="shortcuts-sheet-prompt">{{ labels.shortcutsSheetPress }}</span>
          <span v-else data-slot="itemKeys" :class="['shortcuts-sheet-keys', ui?.itemKeys]">
            <BaseKbd v-for="key in keys" :key="key" :value="key" />
          </span>
        </button>
        <span v-else data-slot="itemKeys" :class="['shortcuts-sheet-keys', ui?.itemKeys]">
          <template v-for="key in keys" :key="key">
            <BaseKbd v-if="key !== 'right-click'" :value="key" />
            <span v-else class="shortcuts-sheet-note">{{ labels.shortcutsSheetRightClick }}</span>
          </template>
        </span>
      </span>
    </p>
    <p v-if="clash" class="shortcuts-sheet-clash" role="status">
      <BaseKbd v-for="key in clash.keys" :key="key" :value="key" />
      {{ fillLabel(labels.shortcutsSheetClash, { shortcut: clash.label }) }}
    </p>
  </div>
</template>

<style scoped src="./styles/ShortcutsSheetRow.css"></style>
