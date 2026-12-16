<script setup lang="ts">
import { computed } from 'vue'
import { BaseCaption, BaseEmpty } from '@curlytail/pegboard'
import '../editorIcons'
import PropValueField from './PropValueField.vue'
import { setProp } from './propsEdit'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
const PICKERS: Record<string, 'icon' | 'image'> = {
  'Icon.name': 'icon',
  'IconButton.name': 'icon',
  'IconButton.activeName': 'icon',
  'Image.src': 'image',
}
const node = computed(() => studio.selectedNode)
const spec = computed(() => (node.value ? studio.kit.blocks[node.value.type] : undefined))

function set(nodeId: string, name: string, value: unknown) {
  studio.apply((draft) => setProp(draft, nodeId, name, value))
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
        :value="node.props?.[name]"
        :bound="node.bind?.[name]"
        :picker="PICKERS[`${node.type}.${name}`]"
        @change="set(node.id, name, $event)"
      />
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
