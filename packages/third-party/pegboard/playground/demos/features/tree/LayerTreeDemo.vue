<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, EditorPanelHead, EditorSurface } from '@munsonlabs/pegboard'
import { LayerTree, moveNode, type PlainNode, type TreeId } from '@munsonlabs/pegboard/tree'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../../app/specimens'

const nodes = ref<PlainNode[]>([
  {
    id: 'page',
    label: 'Page',
    icon: 'i-lucide-frame',
    children: [
      {
        id: 'header',
        label: 'Header',
        icon: 'i-lucide-panel-top',
        children: [
          { id: 'logo', label: 'Logo', icon: 'i-lucide-image' },
          { id: 'title', label: 'Title', icon: 'i-lucide-type' },
        ],
      },
      { id: 'hero', label: 'Hero image', icon: 'i-lucide-image' },
      { id: 'body', label: 'Body', icon: 'i-lucide-panel-top', children: [{ id: 'summary', label: 'Summary', icon: 'i-lucide-type' }] },
      { id: 'button', label: 'Read more', icon: 'i-lucide-rectangle-horizontal' },
    ],
  },
])
const selected = ref('hero')
const hovered = ref<TreeId>()
const hidden = ref(new Set<TreeId>())

// Only the frames take children: text and images don't.
const canNest = (node: PlainNode) => node.icon === 'i-lucide-frame' || node.icon === 'i-lucide-panel-top'

const renamed = (list: PlainNode[], id: TreeId, label: string): PlainNode[] =>
  list.map((node) => (node.id === id ? { ...node, label } : { ...node, children: node.children && renamed(node.children, id, label) }))

function toggleHidden(id: TreeId) {
  const next = new Set(hidden.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  hidden.value = next
}
</script>

<template>
  <SpecimenSheet class="layer-tree-demo">
    <SpecimenRow label="Drag a row between others or onto a frame; double-click a name to rename it">
      <EditorSurface class="layer-tree-demo-panel">
        <EditorPanelHead icon="i-lucide-layers" label="Layers" />
        <LayerTree
          v-model="selected"
          :nodes="nodes"
          :can-nest="canNest"
          :can-move="(node) => node.id !== 'page'"
          renamable
          @move="(move) => (nodes = moveNode(nodes, move))"
          @rename="({ id, label }) => (nodes = renamed(nodes, id, label))"
          @hover="(id) => (hovered = id)"
        >
          <template #actions="{ node }">
            <BaseButton
              :icon="hidden.has(node.id) ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              size="xs"
              color="neutral"
              variant="ghost"
              :aria-label="hidden.has(node.id) ? `Show ${node.label}` : `Hide ${node.label}`"
              @click="toggleHidden(node.id)"
            />
          </template>
        </LayerTree>
      </EditorSurface>
    </SpecimenRow>
    <SpecimenRow label="With a row focused: the arrows step and open it, Alt and the arrows move it">
      <SpecimenItem label="Selected">
        <code class="layer-tree-demo-value">{{ selected }}</code>
      </SpecimenItem>
      <SpecimenItem label="Pointed at">
        <code class="layer-tree-demo-value">{{ hovered ?? 'nothing' }}</code>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.layer-tree-demo {
  width: min(30rem, 100%);
}
.layer-tree-demo-panel {
  display: flex;
  flex-direction: column;
  width: 18rem;
  max-width: 100%;
  max-height: 24rem;
}
.layer-tree-demo-value {
  padding: 0.25rem 0.5rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  font-family: var(--editor-font-mono);
  font-size: 0.75rem;
}
</style>
