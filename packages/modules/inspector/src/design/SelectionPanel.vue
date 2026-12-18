<script setup lang="ts">
import { computed } from 'vue'
import { findNode, pathTo } from '@curlytail/core/editing'
import { BaseButton, BaseCaption, BaseDropdownMenu, BaseTooltip } from '@curlytail/pegboard'
import { SelectionPath } from '@curlytail/pegboard/tree'
import type { TreeId } from '@curlytail/pegboard/tree'
import { iconFor, labelFor } from '../model/blocks'
import { useSelectedNode } from '../editing/useSelectedNode'
import NodeSections from './NodeSections.vue'

const { studio, kit, node, spec, addItems, canAdd, moreItems } = useSelectedNode()

const path = computed(() =>
  studio.selected && studio.node
    ? pathTo(studio.selected.root, studio.node).map((id) => {
        const type = findNode(studio.selected!.root, id)!.type
        return { id, label: labelFor(type, kit.value), icon: iconFor(type, kit.value) }
      })
    : [],
)
const selected = computed({ get: () => studio.node, set: (id: TreeId | undefined) => studio.selectNode(id === undefined ? undefined : String(id)) })
</script>

<template>
  <div v-if="node && studio.selected" class="selection-panel">
    <div class="selection-panel-head">
      <BaseTooltip :text="`A ${node.type}${spec?.container ? ', which holds others' : ''}`">
        <span class="selection-panel-type">{{ labelFor(node.type, kit) }}</span>
      </BaseTooltip>
      <BaseCaption class="selection-panel-id" :text="`#${node.id}`" />
      <div class="selection-panel-actions">
        <BaseDropdownMenu v-if="!studio.pinned" :items="addItems" :content="{ align: 'end' }" :disabled="!canAdd">
          <BaseTooltip :text="canAdd ? (spec?.container ? 'Add inside' : 'Add after') : 'Nothing more fits here'">
            <BaseButton icon="i-lucide-plus" size="xs" color="neutral" variant="ghost" aria-label="Add" :disabled="!canAdd" />
          </BaseTooltip>
        </BaseDropdownMenu>
        <BaseDropdownMenu :items="moreItems" :content="{ align: 'end' }">
          <BaseTooltip text="Move, duplicate, delete">
            <BaseButton icon="i-lucide-ellipsis" size="xs" color="neutral" variant="ghost" aria-label="Move, duplicate, delete" />
          </BaseTooltip>
        </BaseDropdownMenu>
      </div>
    </div>
    <SelectionPath v-if="path.length > 1" v-model="selected" :path="path" class="selection-panel-path" />
    <NodeSections
      :kit="kit"
      :definition="studio.selected"
      :node-id="node.id"
      :variant="studio.pinned"
      :vars="studio.vars"
      :simple="studio.simple"
      @change="studio.apply"
    />
  </div>
</template>

<style scoped>
.selection-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.selection-panel-head {
  display: flex;
  gap: 0.375rem;
  align-items: center;
  padding: 0.375rem 0.5rem 0.25rem 0.75rem;
}

.selection-panel-type {
  flex-shrink: 0;
  font-weight: 500;
}

.selection-panel-id {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selection-panel-actions {
  display: flex;
  margin-inline-start: auto;
}

.selection-panel-path {
  padding: 0 0.75rem 0.375rem;
}
</style>
