<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { findNode, pathTo } from '@curlytail/core/editing'
import { BaseButton, BaseDropdownMenu, BaseIcon, BaseTooltip } from '@curlytail/pegboard'
import { SelectionPath } from '@curlytail/pegboard/tree'
import type { TreeId } from '@curlytail/pegboard/tree'
import { iconFor, labelFor } from '../model/blocks'
import { slotCalled } from '../model/slots'
import { useSelectedNode } from '../editing/useSelectedNode'
import DesignHead from './DesignHead.vue'
import NodeSections from './NodeSections.vue'

const NOTHING_FITS = 'Nothing more fits here: this part of its container is full, or takes nothing else'

const { editor, kit, node, spec, hidden, toggleHidden, addItems, canAdd, moreItems } = useSelectedNode()

const path = computed(() =>
  editor.selected && editor.node
    ? pathTo(editor.selected.root, editor.node).map((id) => {
        const type = findNode(editor.selected!.root, id)!.type
        return { id, label: labelFor(type, kit.value), icon: iconFor(type, kit.value) }
      })
    : [],
)
// Why what's selected isn't on the canvas, when it isn't: hidden in the pinned variant, itself or inside what's hidden,
// or not drawn for this data.
type Offscreen = { kind: 'hidden'; id: string; self: boolean } | { kind: 'data' }
const offscreen = ref<Offscreen>()
const drawn = (id: string) => editor.canvas?.querySelector(`[data-node-id="${CSS.escape(id)}"]`)
watch(
  () => [editor.node, editor.selected, editor.variant, editor.sample, editor.frameMode],
  async () => {
    await nextTick()
    if (!editor.selected || !editor.node || drawn(editor.node)) return void (offscreen.value = undefined)
    const hider = pathTo(editor.selected.root, editor.node).find((id) => hidden.value.has(id))
    offscreen.value = hider ? { kind: 'hidden', id: hider, self: hider === editor.node } : { kind: 'data' }
  },
  { immediate: true, flush: 'post' },
)

const selected = computed({ get: () => editor.node, set: (id: TreeId | undefined) => editor.selectNode(id === undefined ? undefined : String(id)) })
</script>

<template>
  <div v-if="node && editor.selected" class="selection-panel">
    <DesignHead :icon="iconFor(node.type, kit)">
      <BaseTooltip :text="spec?.description ?? `A ${node.type}${spec?.container ? ', which holds others' : ''}`">
        <span class="selection-panel-type">{{ labelFor(node.type, kit) }}</span>
      </BaseTooltip>
      <code class="selection-panel-id">#{{ node.id }}</code>
      <span v-if="slotCalled(node)" class="selection-panel-slot">· {{ slotCalled(node) }}</span>
      <template #actions>
        <BaseDropdownMenu v-if="!editor.pinned" :items="addItems" :content="{ align: 'end' }" :disabled="!canAdd">
          <BaseTooltip :text="canAdd ? (spec?.container ? 'Add inside' : 'Add after') : NOTHING_FITS">
            <BaseButton icon="i-lucide-plus" size="xs" color="neutral" variant="ghost" aria-label="Add" :disabled="!canAdd" />
          </BaseTooltip>
        </BaseDropdownMenu>
        <BaseDropdownMenu :items="moreItems" :content="{ align: 'end' }">
          <BaseTooltip text="Move, duplicate, delete">
            <BaseButton icon="i-lucide-ellipsis" size="xs" color="neutral" variant="ghost" aria-label="Move, duplicate, delete" />
          </BaseTooltip>
        </BaseDropdownMenu>
      </template>
    </DesignHead>
    <SelectionPath v-if="path.length > 1" v-model="selected" :path="path" class="selection-panel-path" />
    <p v-if="editor.pinned" class="selection-panel-variant">Editing <strong>{{ editor.pinned }}</strong>: changes go to the variant.</p>
    <div v-if="offscreen" class="selection-panel-offscreen">
      <BaseIcon name="i-lucide-eye-off" class="selection-panel-offscreen-icon" />
      <span v-if="offscreen.kind === 'hidden'" class="selection-panel-offscreen-text">
        {{ offscreen.self ? 'Hidden' : `Inside #${offscreen.id}, which is hidden` }} in {{ editor.pinned }}.
      </span>
      <span v-else class="selection-panel-offscreen-text">Not shown for this data: its <em>Show when</em>, or an empty value, hides it.</span>
      <BaseButton
        v-if="offscreen.kind === 'hidden'"
        label="Show"
        size="xs"
        color="warning"
        variant="soft"
        @click="toggleHidden((offscreen as { id: string }).id)"
      />
    </div>
    <NodeSections
      :kit="kit"
      :definition="editor.selected"
      :node-id="node.id"
      :variant="editor.pinned"
      :vars="editor.vars"
      :simple="editor.simple"
      @change="editor.apply"
    />
  </div>
</template>

<style scoped>
.selection-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.selection-panel-type {
  flex-shrink: 0;
  font-weight: 500;
}

.selection-panel-id {
  min-width: 0;
  overflow: hidden;
  color: var(--editor-text-dimmed);
  font-family: var(--editor-font-mono);
  font-size: 0.6875rem;
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selection-panel-slot {
  flex-shrink: 0;
  color: var(--editor-text-muted);
  font-size: 0.6875rem;
  font-weight: 400;
}

.selection-panel-variant,
.selection-panel-offscreen {
  padding: 0.375rem 0.75rem;
  border-bottom: 1px solid var(--editor-border);
  background-color: color-mix(in oklab, var(--editor-warning) 10%, transparent);
  color: var(--editor-warning);
  font-size: 0.75rem;
  line-height: 1rem;
}

.selection-panel-offscreen {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.selection-panel-offscreen-icon {
  flex-shrink: 0;
  width: 0.875rem;
  height: 0.875rem;
}

.selection-panel-offscreen-text {
  flex: 1;
}

.selection-panel-path {
  padding: 0 0.75rem 0.375rem;
}
</style>
