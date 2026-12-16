<script setup lang="ts">
import { computed } from 'vue'
import type { TreeNode } from '@curlytail/core'
import { BaseBadge, BaseButton, BaseEmpty, BaseTooltip } from '@curlytail/pegboard'
import { LayerTree } from '@curlytail/pegboard/tree'
import type { DragItem } from '@curlytail/pegboard/drag'
import type { TreeDrop, TreeId, TreeMove } from '@curlytail/pegboard/tree'
import { hintFor, iconFor, labelFor } from '../model/blocks'
import { dropItem, itemPosition } from '../model/drop'
import { hiddenIn, setHidden } from '../model/fields'
import { duplicateNode, removeNode } from '../model/nodes'
import { childrenIn, moveTo } from '../model/order'
import { useEditing } from '../editing/useEditing'
import type { DraggedItem } from '../types'

const { studio, kit, fieldHints, applyAndSelect } = useEditing()
const definition = computed(() => studio.selected)
const hidden = computed(() => (definition.value ? hiddenIn(definition.value, studio.pinned) : new Set<string>()))

const asNode = (node: unknown) => node as TreeNode
const childrenOf = (node: unknown) => (definition.value ? childrenIn(definition.value, studio.pinned, asNode(node)) : [])
const isRoot = (node: unknown) => asNode(node).id === definition.value?.root.id

const selected = computed({
  get: () => studio.node,
  set: (id: TreeId | undefined) => studio.selectNode(id === undefined ? undefined : String(id)),
})

function landingOf(item: DragItem, node: unknown, fraction: number) {
  return definition.value && itemPosition(kit.value, definition.value, studio.pinned, item as DraggedItem, asNode(node).id, fraction)
}

function drop({ item, id, position }: TreeDrop) {
  if (definition.value)
    applyAndSelect(dropItem(kit.value, definition.value, studio.pinned, item as DraggedItem, String(id), position, undefined, fieldHints()))
}

function move({ id, parent, index }: TreeMove) {
  if (definition.value && parent !== null) studio.apply(moveTo(definition.value, studio.pinned, String(id), String(parent), index))
}

function remove(id: string) {
  if (!definition.value) return
  studio.apply(removeNode(definition.value, id))
  if (studio.node === id) studio.selectNode(undefined)
}

const duplicate = (id: string) => definition.value && applyAndSelect(duplicateNode(definition.value, id))
const toggleHidden = (id: string) =>
  definition.value && studio.pinned && studio.apply(setHidden(definition.value, studio.pinned, id, !hidden.value.has(id)))
const isHidden = (id: string) => hidden.value.has(id)
</script>

<template>
  <div class="layers-tab">
    <BaseEmpty
      v-if="!definition"
      class="layers-tab-empty"
      icon="i-lucide-layers"
      description="Open a widget to see its layers."
      variant="none"
      size="sm"
    />
    <LayerTree
      v-else
      v-model="selected"
      class="layers-tab-tree"
      label="Layers"
      :nodes="[definition.root]"
      :id-of="(node) => asNode(node).id"
      :label-of="(node) => labelFor(asNode(node).type, kit)"
      :icon-of="(node) => iconFor(asNode(node).type, kit)"
      :children-of="childrenOf"
      :can-nest="(node) => !!kit.blocks[asNode(node).type]?.container"
      :can-move="(node) => !isRoot(node)"
      :item-of="(node) => ({ node: asNode(node).id })"
      :landing-of="landingOf"
      @drop="drop"
      @move="move"
      @hover="(id) => (studio.hovered = id === undefined ? undefined : String(id))"
    >
      <template #label="{ node, row }">
        <span class="layers-tab-label" :data-hidden="isHidden(String(row.id)) || undefined">
          <span class="layers-tab-name">{{ row.label }}</span>
          <span v-if="hintFor(asNode(node))" class="layers-tab-hint">{{ hintFor(asNode(node)) }}</span>
          <BaseBadge v-if="asNode(node).slot" class="layers-tab-slot" :label="asNode(node).slot" size="sm" variant="soft" color="neutral" />
        </span>
      </template>
      <template #actions="{ node }">
        <template v-if="!isRoot(node)">
          <BaseTooltip v-if="studio.pinned" :text="isHidden(asNode(node).id) ? 'Show in this variant' : 'Hide in this variant'">
            <BaseButton
              :icon="isHidden(asNode(node).id) ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              size="xs"
              color="warning"
              variant="ghost"
              :aria-label="`${isHidden(asNode(node).id) ? 'Show' : 'Hide'} ${asNode(node).id} in this variant`"
              @click="toggleHidden(asNode(node).id)"
            />
          </BaseTooltip>
          <template v-else>
            <BaseTooltip text="Duplicate">
              <BaseButton
                icon="i-lucide-copy"
                size="xs"
                color="neutral"
                variant="ghost"
                :aria-label="`Duplicate ${asNode(node).id}`"
                @click="duplicate(asNode(node).id)"
              />
            </BaseTooltip>
            <BaseTooltip text="Delete">
              <BaseButton
                icon="i-lucide-trash-2"
                size="xs"
                color="neutral"
                variant="ghost"
                :aria-label="`Delete ${asNode(node).id}`"
                @click="remove(asNode(node).id)"
              />
            </BaseTooltip>
          </template>
        </template>
      </template>
    </LayerTree>
  </div>
</template>

<style scoped>
.layers-tab {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.layers-tab-tree {
  flex: 1;
}

.layers-tab-label {
  display: flex;
  gap: 0.375rem;
  align-items: center;
  min-width: 0;
}

.layers-tab-label[data-hidden] {
  opacity: 0.45;
}

.layers-tab-name,
.layers-tab-hint {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.layers-tab-name {
  flex-shrink: 0;
}

.layers-tab-hint {
  min-width: 0;
  color: var(--editor-text-dimmed);
  font-family: var(--editor-font-mono);
  font-size: 0.6875rem;
}

.layers-tab-slot {
  flex-shrink: 0;
  margin-inline-start: auto;
  color: var(--editor-text-muted);
  font-weight: 400;
}
</style>
