<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseDropdownMenu, BaseTooltip } from '@curlytail/pegboard'
import { addableBlocks } from '../model/blocks'
import { placeFor } from '../model/nodes'
import { useAddBlock } from '../editing/useAddBlock'
import { useEditing } from '../editing/useEditing'

const { editor, kit } = useEditing()
const { addBlock } = useAddBlock()

const items = computed(() =>
  editor.selected
    ? addableBlocks(kit.value, editor.selected)
        .filter(({ type }) => placeFor(kit.value, editor.selected!, editor.node, type))
        .map(({ type, label, icon }) => ({ label, icon, onSelect: () => addBlock(type) }))
    : [],
)
</script>

<template>
  <span v-if="editor.pinned" class="layers-actions-pinned">hide or reorder in {{ editor.pinned }}</span>
  <BaseDropdownMenu v-else-if="editor.selected" :items="items" :content="{ align: 'start' }" :disabled="!items.length">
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
