<script setup lang="ts">
import { computed } from 'vue'
import type { PropSpec, Test } from '@curlytail/core'
import { findNode } from '@curlytail/core/editing'
import { ownIconSet } from '@curlytail/sdk/checks'
import { BaseCaption, BaseEmpty, InspectorRow } from '@curlytail/pegboard'
import IfField from '../match/IfField.vue'
import '../editorIcons'
import PropValueField from './PropValueField.vue'
import { setOverrideProp } from '../variants/variantEdits'
import { setProp } from './propsEdit'
import { useEditor } from '../state/createEditor'

const editor = useEditor()
const node = computed(() => editor.selectedNode)
const pickerOf = (name: string, prop: PropSpec) => prop.format ?? (node.value?.type === 'Image' && name === 'src' ? 'image' : undefined)
const iconSet = computed(() => (node.value ? ownIconSet(node.value, editor.kit) : undefined))
const spec = computed(() => (node.value ? editor.kit.blocks[node.value.type] : undefined))

const inScope = computed(() => (editor.selected && node.value ? editor.valuesAt(editor.kit, editor.selected, node.value.id) : []))

function setIf(nodeId: string, test: Test | undefined) {
  editor.apply((draft) => {
    const found = findNode(draft.root, nodeId)
    if (!found) return
    if (test) found.if = test
    else delete found.if
  })
}

const pinnedOverride = computed(() =>
  editor.pinned && node.value ? editor.selected?.variants?.find((each) => each.id === editor.pinned)?.overrides?.[node.value.id] : undefined,
)
const valueOf = (name: string) =>
  pinnedOverride.value?.props && name in pinnedOverride.value.props ? pinnedOverride.value.props[name] : node.value?.props?.[name]

function set(nodeId: string, name: string, value: unknown) {
  const pinned = editor.pinned
  editor.apply((draft) => (pinned ? setOverrideProp(draft, pinned, nodeId, name, value) : setProp(draft, nodeId, name, value)))
}
</script>

<template>
  <section class="props-panel">
    <BaseCaption v-if="node" class="props-panel-title" :text="`${node.type} · ${node.id}`" />
    <BaseEmpty
      v-if="!node || !spec"
      class="props-panel-empty"
      :icon="node ? 'i-lucide-circle-alert' : 'i-lucide-mouse-pointer-2'"
      :description="node ? `The kit has no ${node.type} block.` : 'Click a block on the canvas to edit it.'"
      variant="none"
      size="sm"
    />
    <div v-else class="props-panel-rows editor-fields">
      <PropValueField
        v-for="(prop, name) in spec.props"
        :key="`${node.id}.${name}`"
        :name="name"
        :prop="prop"
        :value="valueOf(name)"
        :bound="node.bind?.[name]"
        :picker="pickerOf(name, prop)"
        :icon-set="iconSet"
        :read-only="editor.simple && !!node.bind?.[name]"
        @change="set(node.id, name, $event)"
      />
      <InspectorRow v-if="!editor.simple" class="props-panel-if" label="Shown when" top>
        <IfField :model-value="node.if" :values="inScope" @update:model-value="setIf(node.id, $event)" />
      </InspectorRow>
    </div>
  </section>
</template>

<style scoped>
.props-panel,
.props-panel-rows {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.props-panel {
  padding: 0.75rem;
}
</style>
