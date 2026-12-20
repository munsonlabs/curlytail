<script setup lang="ts">
import { computed } from 'vue'
import type { TreeNode } from '@curlytail/core'
import { pathTo, retiredUses } from '@curlytail/core/editing'
import { BaseBadge, BaseButton, BaseEmpty, BaseIcon, BaseTooltip } from '@curlytail/pegboard'
import { LayerTree } from '@curlytail/pegboard/tree'
import type { DragItem } from '@curlytail/pegboard/drag'
import type { TreeDrop, TreeId, TreeMove } from '@curlytail/pegboard/tree'
import { hintFor, iconFor, labelFor } from '../model/blocks'
import { dropItem, itemPosition } from '../model/drop'
import { hiddenIn, setHidden } from '../model/fields'
import { duplicateNode, removeNode } from '../model/nodes'
import { slotCalled } from '../model/slots'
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
// Inside what the variant hides, so hidden too: dimmed as it is.
const isDimmed = (id: string) => !!definition.value && pathTo(definition.value.root, id).some((each) => hidden.value.has(each))
const retired = computed(() => new Map(definition.value ? retiredUses(kit.value, [definition.value]).map((use) => [use.nodeId, use]) : []))
const retiredNote = (id: string) => {
  const use = retired.value.get(id)
  return use && `Retired: use ${use.replacement ?? 'another block'}`
}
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
        <span class="layers-tab-label" :data-hidden="isDimmed(String(row.id)) || undefined">
          <span class="layers-tab-name">{{ row.label }}</span>
          <span v-if="hintFor(asNode(node))" class="layers-tab-hint">{{ hintFor(asNode(node)) }}</span>
          <BaseTooltip v-if="retiredNote(asNode(node).id)" :text="retiredNote(asNode(node).id)!">
            <BaseBadge class="layers-tab-retired" label="Retired" size="sm" variant="soft" color="warning" />
          </BaseTooltip>
          <BaseTooltip v-if="asNode(node).if" text="Shows only when its condition holds">
            <BaseIcon name="i-lucide-eye-off" class="layers-tab-conditional" aria-label="Shows only when its condition holds" />
          </BaseTooltip>
          <BaseBadge v-if="asNode(node).slot" class="layers-tab-slot" :label="asNode(node).slot" size="sm" variant="soft" color="neutral" />
          <code class="layers-tab-id" :data-shown="asNode(node).id === studio.node || undefined">#{{ asNode(node).id }}</code>
          <span v-if="slotCalled(asNode(node))" class="layers-tab-slot-name">· {{ slotCalled(asNode(node)) }}</span>
          <BaseButton
            v-if="studio.pinned && isHidden(asNode(node).id)"
            class="layers-tab-hidden"
            icon="i-lucide-eye-off"
            size="xs"
            color="warning"
            variant="ghost"
            :aria-label="`Show ${asNode(node).id} in this variant`"
            @click.stop="toggleHidden(asNode(node).id)"
          />
        </span>
      </template>
      <template #actions="{ node }">
        <template v-if="!isRoot(node)">
          <template v-if="studio.pinned">
            <BaseTooltip v-if="!isHidden(asNode(node).id)" text="Hide in this variant">
              <BaseButton
                icon="i-lucide-eye"
                size="xs"
                color="warning"
                variant="ghost"
                :aria-label="`Hide ${asNode(node).id} in this variant`"
                @click="toggleHidden(asNode(node).id)"
              />
            </BaseTooltip>
          </template>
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

.layers-tab-retired,
.layers-tab-conditional,
.layers-tab-id,
.layers-tab-slot-name,
.layers-tab-hidden {
  flex-shrink: 0;
}

.layers-tab-conditional {
  width: 0.75rem;
  height: 0.75rem;
  color: var(--editor-text-dimmed);
}

.layers-tab-slot-name {
  color: var(--editor-text-dimmed);
  font-size: 0.6875rem;
}

/* Its id on the row pointed at, and the one selected. */
.layers-tab-id {
  display: none;
  color: var(--editor-text-dimmed);
  font-family: var(--editor-font-mono);
  font-size: 0.6875rem;
}

.layers-tab-id[data-shown],
:deep(.layer-tree-row:hover) .layers-tab-id {
  display: inline;
}

.layers-tab-hidden {
  margin-inline-start: auto;
}

.layers-tab-slot {
  flex-shrink: 0;
  margin-inline-start: auto;
  color: var(--editor-text-muted);
  font-weight: 400;
}
</style>
