import { computed, toValue } from 'vue'
import { useKeyBindings } from '../composables/useKeyBindings'
import { useLabels } from '../composables/useLabels'
import type { ScriptDocs } from '../types/docs'
import type { UndoableHistory, UndoControl } from '../types/panels'
import type { KeyBindings, Shortcut } from '../types/keys'

const UNDO = { icon: 'i-lucide-undo-2', kbds: ['meta', 'z'] }
const REDO = { icon: 'i-lucide-redo-2', kbds: ['shift', 'meta', 'z'] }

/**
 * Undo and redo as every editor offers them, from a history's `undo`, `redo`, `canUndo` and `canRedo` (a ref, a getter
 * or a value): `shortcuts` for `useShortcuts` (⌘Z, and ⇧⌘Z or ⌘Y; a field keeps its own), `menu` as a menu's items, and
 * `buttons` to draw as the toolbar's, each disabled while there's nothing to do. `history` can be `useHistory`'s. The
 * shortcuts' ids are `undo` and `redo`: given other keys (`ShortcutsSheet` with `rebindable`), the menu and buttons show
 * those, from `bindings`, the page's own `useKeyBindings()` unless it's given another.
 */
export function undoControls({ undo, redo, canUndo, canRedo }: UndoableHistory, { bindings = useKeyBindings() }: { bindings?: KeyBindings } = {}) {
  const labels = useLabels()
  const group = labels.value.undoControlsGroup
  const shortcuts: Shortcut[] = [
    { id: 'undo', keys: UNDO.kbds, run: undo, when: () => !!toValue(canUndo), group, label: labels.value.undo },
    { id: 'redo', keys: REDO.kbds, also: [['meta', 'y']], run: redo, when: () => !!toValue(canRedo), group, label: labels.value.redo },
  ]
  const undoItem = () => ({ ...UNDO, label: labels.value.undo, kbds: bindings.keysOf({ id: 'undo', keys: UNDO.kbds }), disabled: !toValue(canUndo) })
  const redoItem = () => ({ ...REDO, label: labels.value.redo, kbds: bindings.keysOf({ id: 'redo', keys: REDO.kbds }), disabled: !toValue(canRedo) })
  const menu = computed<UndoControl[]>(() => [
    { ...undoItem(), onSelect: undo },
    { ...redoItem(), onSelect: redo },
  ])
  const buttons = computed<UndoControl[]>(() => [
    { ...undoItem(), onClick: undo },
    { ...redoItem(), onClick: redo },
  ])
  return { shortcuts, menu, buttons }
}

export const docs: ScriptDocs = {
  undoControls: {
    howItWorks: [
      '`undoControls` keeps no history of its own: it takes `undo`, `redo`, `canUndo` and `canRedo` from whatever does, so any history works.',
      'It gives the same two actions three ways: `shortcuts` for `useShortcuts`, `menu` for a dropdown, and `buttons` to draw, as `useZoom` does for zooming.',
      'A shortcut’s `when` is `canUndo` or `canRedo`, so ⌘Z with nothing to undo is left to the browser. And they aren’t `whileTyping`, so ⌘Z in a field undoes the typing, not the editor.',
      '`menu` and `buttons` are computed, so each is disabled the moment there’s nothing to undo or redo.',
      'Its words are the `BaseApp`’s labels: `undo`, `redo`, and `undoControlsGroup` for the shortcuts’ group.',
    ],
    tryIt:
      'Add a few cards, then undo and redo with the buttons, the menu, or ⌘Z and ⇧⌘Z. Pick a step in History to go back to it, or move along it with the arrows.',
    usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, EditorPill, undoControls, useHistory, useShortcuts } from '@munsonlabs/pegboard'

const cards = ref(['Headline'])
const history = useHistory()
const controls = undoControls(history)
useShortcuts(controls.shortcuts)

function addCard() {
  const before = cards.value
  const after = [...before, 'Card']
  cards.value = after
  history.record('Add a card', { undo: () => (cards.value = before), redo: () => (cards.value = after) })
}
</script>

<template>
  <EditorPill>
    <BaseButton
      v-for="button in controls.buttons.value"
      :key="button.label"
      :icon="button.icon"
      :aria-label="button.label"
      :disabled="button.disabled"
      color="neutral"
      variant="ghost"
      @click="button.onClick"
    />
  </EditorPill>
  <BaseButton label="Add a card" @click="addCard" />
</template>`,
  },
}
