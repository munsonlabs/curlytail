<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseDropdownMenu, BaseTooltip } from '@curlytail/pegboard'
import { addableBlocks } from '../model/blocks'
import { placeFor } from '../model/nodes'
import { useAddBlock } from '../editing/useAddBlock'
import { useEditing } from '../editing/useEditing'

const { studio, kit } = useEditing()
const { addBlock } = useAddBlock()

const items = computed(() =>
  studio.selected
    ? addableBlocks(kit.value, studio.selected)
        .filter(({ type }) => placeFor(kit.value, studio.selected!, studio.node, type))
        .map(({ type, label, icon }) => ({ label, icon, onSelect: () => addBlock(type) }))
    : [],
)
</script>

<template>
  <span v-if="studio.pinned" class="layers-actions-pinned">hide or reorder in {{ studio.pinned }}</span>
  <BaseDropdownMenu v-else-if="studio.selected" :items="items" :content="{ align: 'start' }" :disabled="!items.length">
    <BaseTooltip text="Add a block inside what’s selected, or after it">
      <BaseButton icon="i-lucide-plus" size="xs" color="neutral" variant="ghost" aria-label="Add a block" :disabled="!items.length" />
    </BaseTooltip>
  </BaseDropdownMenu>
</template>

<style scoped>
.layers-actions-pinned {
  color: var(--editor-warning);
  font-size: 0.6875rem;
  font-weight: 400;
  white-space: nowrap;
}
</style>
