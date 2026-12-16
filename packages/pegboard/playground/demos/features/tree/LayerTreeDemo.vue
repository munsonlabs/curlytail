<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, EditorPanelHead, EditorSurface } from '@curlytail/pegboard'
import { vDrag, type DragItem, type DropPosition } from '@curlytail/pegboard/drag'
import { LayerTree, landingPosition, moveNode, type PlainNode, type TreeDrop, type TreeId } from '@curlytail/pegboard/tree'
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

const TILES = ['Note', 'Photo']
const shared = ref<PlainNode[]>([
  { id: 'board', label: 'Board', icon: 'i-lucide-frame', children: [{ id: 'first', label: 'First note', icon: 'i-lucide-type' }] },
])
const dropped = ref('nothing yet')

// A tile from outside the tree lands as a row of the tree's own would; rows here only take tiles.
const landingOf = (item: DragItem, node: PlainNode, fraction: number): DropPosition | undefined =>
  typeof item.tile === 'string' ? landingPosition(fraction, canNest(node)) : undefined

function placed(list: PlainNode[], { item, id, position }: TreeDrop): PlainNode[] {
  const tile: PlainNode = { id: `${item.tile}-${Date.now()}`, label: String(item.tile), icon: 'i-lucide-file' }
  return list.flatMap((node) => {
    if (node.id === id && position === 'inside') return [{ ...node, children: [...(node.children ?? []), tile] }]
    if (node.id === id) return position === 'before' ? [tile, node] : [node, tile]
    return [{ ...node, children: node.children && placed(node.children, { item, id, position }) }]
  })
}

function drop(at: TreeDrop) {
  shared.value = placed(shared.value, at)
  dropped.value = `${at.item.tile}, ${at.position} ${at.id}`
}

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
    <SpecimenRow label="Drops shared with the page: drag a tile onto a row (itemOf, landingOf, drop)">
      <div class="layer-tree-demo-tiles">
        <BaseButton
          v-for="tile in TILES"
          :key="tile"
          v-drag="{ item: { tile } }"
          :label="tile"
          icon="i-lucide-grip-vertical"
          size="xs"
          color="neutral"
          variant="outline"
        />
      </div>
      <EditorSurface class="layer-tree-demo-panel">
        <LayerTree :nodes="shared" :item-of="(node) => ({ row: node.id })" :landing-of="landingOf" @drop="drop" />
      </EditorSurface>
      <SpecimenItem label="Dropped">
        <code class="layer-tree-demo-value">{{ dropped }}</code>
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
.layer-tree-demo-tiles {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}
.layer-tree-demo-value {
  padding: 0.25rem 0.5rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  font-family: var(--editor-font-mono);
  font-size: 0.75rem;
}
</style>
