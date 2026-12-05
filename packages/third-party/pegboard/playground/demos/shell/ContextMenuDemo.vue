<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { BaseButton, ContextMenu, useNotify } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const notify = useNotify()
const cards = ref(['Headline', 'Image', 'Button'])
const picked = ref('')
const board = useTemplateRef('board')

// Only a card opens the menu, and right-clicking one picks it first, as a canvas selects what it's opening.
function onCard(event: MouseEvent) {
  picked.value = (event.target as Element).closest<HTMLElement>('[data-card]')?.dataset.card ?? ''
  return !!picked.value
}
const items = computed(() => [
  [
    { label: 'Duplicate', icon: 'i-lucide-copy', kbds: ['meta', 'd'], onSelect: () => cards.value.push(`${picked.value} copy`) },
    { label: 'Move to the top', icon: 'i-lucide-arrow-up-to-line', disabled: cards.value[0] === picked.value, onSelect: moveToTop },
  ],
  [{ label: 'Copy its name', icon: 'i-lucide-clipboard', onSelect: () => notify(`Copied “${picked.value}”`) }],
  [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: () => cards.value.splice(cards.value.indexOf(picked.value), 1) }],
])
function moveToTop() {
  cards.value = [picked.value, ...cards.value.filter((card) => card !== picked.value)]
}
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Right-click a card">
      <div ref="board" class="context-menu-demo-board">
        <BaseButton
          v-for="card in cards"
          :key="card"
          :data-card="card"
          :label="card"
          color="neutral"
          :variant="card === picked ? 'outline' : 'soft'"
          @click="picked = card"
        />
      </div>
    </SpecimenRow>
  </SpecimenSheet>
  <ContextMenu :target="board" :items="items" :when="onCard" :title="picked" />
</template>

<style scoped>
.context-menu-demo-board {
  display: grid;
  gap: 0.5rem;
  width: 16rem;
}
</style>
