<script setup lang="ts">
import { ref } from 'vue'
import {
  BaseButton,
  BaseInput,
  BaseSwitch,
  BaseTooltip,
  EditorPill,
  shortcutGroups,
  ShortcutsSheet,
  useKeyBindings,
  useShortcuts,
} from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const undone = ref(0)
const redone = ref(0)
const sheet = ref(false)
const rebindable = ref(true)
// Each with an id can be given other keys in the sheet; the space bar's can't.
const SHORTCUTS = [
  { id: 'undo', keys: ['meta', 'z'], label: 'Undo', run: () => undone.value++ },
  { id: 'redo', keys: ['shift', 'meta', 'z'], label: 'Redo', run: () => redone.value++ },
  { id: 'shortcuts', keys: ['?'], label: 'These shortcuts', run: () => (sheet.value = !sheet.value) },
  { keys: ['space'], label: 'Hold and drag to pan', group: 'View', run: () => {} },
]
useShortcuts(SHORTCUTS)
const bindings = useKeyBindings()
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A toolbar: a tooltip names each button’s keys">
      <EditorPill>
        <BaseTooltip text="Undo" :kbds="bindings.keysOf(SHORTCUTS[0])">
          <BaseButton color="neutral" variant="ghost" icon="i-lucide-undo-2" aria-label="Undo" @click="undone++" />
        </BaseTooltip>
        <BaseButton color="neutral" variant="ghost" icon="i-lucide-keyboard" label="Show the shortcuts" @click="sheet = true" />
      </EditorPill>
    </SpecimenRow>
    <SpecimenRow label="Heard on the window: press ⌘Z, ⇧⌘Z or ?">
      <p class="shortcuts-demo-count" aria-live="polite">Undone {{ undone }} times, redone {{ redone }}.</p>
    </SpecimenRow>
    <SpecimenRow label="Quiet while typing">
      <BaseInput placeholder="⌘Z here undoes the typing" aria-label="A field to type in" class="shortcuts-demo-field" />
    </SpecimenRow>
    <SpecimenRow label="The sheet">
      <BaseSwitch v-model="rebindable" label="Let the sheet change the keys" />
    </SpecimenRow>
  </SpecimenSheet>
  <ShortcutsSheet v-model:open="sheet" :groups="shortcutGroups(SHORTCUTS)" :rebindable="rebindable" />
</template>

<style scoped>
.shortcuts-demo-count {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
.shortcuts-demo-field {
  width: 18rem;
  max-width: 100%;
}
</style>
