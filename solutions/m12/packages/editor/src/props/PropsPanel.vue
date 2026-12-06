<script setup>
import { computed } from 'vue'
import PropValueField from './PropValueField.vue'
import { setProp } from './propsEdit.js'
import { useStudio } from '../state/createStudio.js'

/** The picked node's props, a field for each its block's spec has, each change an edit to the widget. */
const studio = useStudio()
const node = computed(() => studio.selectedNode)
const spec = computed(() => node.value && studio.kit.blocks[node.value.type])

const set = (name, value) => studio.apply((draft) => setProp(draft, node.value.id, name, value))
</script>

<template>
  <section class="props-panel">
    <h2 class="props-panel-title">{{ node ? `${node.type} · ${node.id}` : 'Props' }}</h2>
    <p v-if="!node" class="props-panel-empty">Click a block on the canvas to edit it.</p>
    <p v-else-if="!spec" class="props-panel-empty">The kit has no {{ node.type }} block.</p>
    <template v-else>
      <PropValueField
        v-for="(prop, name) in spec.props"
        :key="`${node.id}.${name}`"
        :name="name"
        :prop="prop"
        :value="node.props?.[name]"
        :bound="node.bind?.[name]"
        @change="set(name, $event)"
      />
    </template>
  </section>
</template>

<style scoped>
.props-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.props-panel-title {
  margin: 0;
  font-size: 1rem;
}
.props-panel-empty {
  margin: 0;
  color: #71717a;
}
</style>
