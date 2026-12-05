<script setup lang="ts">
import { ref } from 'vue'
import {
  BaseButton,
  BaseDropdownMenu,
  BaseTooltip,
  EditorPanelHead,
  EditorPill,
  EditorSurface,
  UndoHistory,
  undoControls,
  useHistory,
  useShortcuts,
} from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const cards = ref(['Headline'])
const history = useHistory()

// Each change keeps the cards as they were and as they are: undoing puts one back, redoing the other.
function change(label: string, next: string[]) {
  const before = cards.value
  cards.value = next
  history.record(label, { undo: () => (cards.value = before), redo: () => (cards.value = next) })
}

const addCard = () => change(`Add card ${cards.value.length + 1}`, [...cards.value, `Card ${cards.value.length + 1}`])
const removeCard = () => change(`Remove ${cards.value.at(-1)}`, cards.value.slice(0, -1))

const controls = undoControls(history)
useShortcuts(controls.shortcuts)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Undo and redo: the buttons, a menu’s items, ⌘Z and ⇧⌘Z">
      <EditorPill>
        <BaseTooltip v-for="button in controls.buttons.value" :key="button.label" :text="button.label" :kbds="button.kbds">
          <BaseButton
            :icon="button.icon"
            :aria-label="button.label"
            :disabled="button.disabled"
            color="neutral"
            variant="ghost"
            @click="button.onClick"
          />
        </BaseTooltip>
        <BaseDropdownMenu :items="[controls.menu.value]">
          <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
        </BaseDropdownMenu>
      </EditorPill>
    </SpecimenRow>
    <SpecimenRow label="Something to undo">
      <BaseButton color="neutral" variant="outline" icon="i-lucide-plus" label="Add a card" @click="addCard" />
      <BaseButton color="neutral" variant="outline" icon="i-lucide-minus" label="Remove one" :disabled="!cards.length" @click="removeCard" />
      <p class="undo-demo-cards">{{ cards.join(' · ') || 'No cards' }}</p>
    </SpecimenRow>
    <SpecimenRow label="The steps, any one gone back to">
      <EditorSurface as="aside" class="undo-demo-panel">
        <EditorPanelHead icon="i-lucide-history" label="History">
          <template #actions>
            <BaseButton icon="i-lucide-trash-2" size="xs" color="neutral" variant="ghost" aria-label="Forget the history" @click="history.clear()" />
          </template>
        </EditorPanelHead>
        <div class="undo-demo-steps">
          <UndoHistory :history="history" />
        </div>
      </EditorSurface>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.undo-demo-cards {
  align-self: center;
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
.undo-demo-panel {
  width: 18rem;
  max-width: 100%;
}
.undo-demo-steps {
  max-height: 14rem;
  overflow-y: auto;
  padding: 0.25rem;
}
</style>
