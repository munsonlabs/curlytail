<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { BaseIcon } from '@curlytail/pegboard'
import { type InsertGroup, type InsertItem, InsertPanel } from '@curlytail/pegboard/drag'
import { useDropTarget } from '@curlytail/pegboard/drag'
import { SpecimenRow } from '../../../app/specimens'

type DemoItem = InsertItem & { preview?: string }

const withDrag = (item: DemoItem) => ({ ...item, drag: { insert: item.key ?? item.label } })

const GROUPS: InsertGroup<DemoItem>[] = [
  {
    label: 'Layout',
    items: [
      { label: 'Stack', icon: 'i-lucide-rows-3', keywords: ['column', 'row'] },
      { label: 'Grid', icon: 'i-lucide-layout-grid', keywords: ['columns'] },
      { label: 'Card', icon: 'i-lucide-square', description: 'A box with a border and a shadow' },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'Text', icon: 'i-lucide-type' },
      { label: 'Image', icon: 'i-lucide-image', keywords: ['picture', 'photo'] },
      { label: 'Button', icon: 'i-lucide-mouse-pointer-click' },
    ],
  },
  {
    label: 'Saved',
    hint: 'Your own, drawn as a picture.',
    items: [{ key: 'hero', label: 'Hero', preview: '/pictures/badge.svg' }],
  },
].map((group) => ({ ...group, items: group.items.map(withDrag) }))

const placed = ref<string[]>([])
const canvas = useTemplateRef('canvas')
const landing = useDropTarget(canvas, {
  accepts: (item) => !!item.insert,
  find: () => ({}),
  drop: (where, { item }) => placed.value.push(String(item.insert)),
})
</script>

<template>
  <div class="insert-demo">
    <SpecimenRow label="The panel">
      <div class="insert-demo-panel">
        <InsertPanel :groups="GROUPS" note="Click to add, or drag onto the canvas." @insert="placed.push($event.key ?? $event.label)">
          <template #icon="{ item }">
            <img v-if="item.preview" :src="item.preview" alt="" class="insert-demo-preview" />
            <BaseIcon v-else-if="item.icon" :name="item.icon" class="insert-demo-icon" />
          </template>
        </InsertPanel>
      </div>
    </SpecimenRow>
    <SpecimenRow label="A canvas to put them on" class="insert-demo-room">
      <div ref="canvas" class="insert-demo-canvas" :class="landing && 'insert-demo-canvas--over'">
        <span v-for="(name, index) in placed" :key="index" class="insert-demo-placed">{{ name }}</span>
        <p v-if="!placed.length" class="insert-demo-empty">Nothing on it yet</p>
      </div>
    </SpecimenRow>
  </div>
</template>

<style scoped>
.insert-demo {
  display: flex;
  width: min(38rem, 100%);
  flex-wrap: wrap;
  gap: 1rem;
}
.insert-demo-panel {
  display: flex;
  width: 16rem;
  max-width: 100%;
  height: 24rem;
  border-radius: var(--editor-radius-card);
  box-shadow: 0 0 0 1px var(--editor-border);
}
.insert-demo-room {
  flex: 1;
  min-width: 12rem;
}
.insert-demo-canvas {
  display: flex;
  min-height: 24rem;
  flex: 1;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 0.375rem;
  padding: 0.75rem;
  border: 1px dashed var(--editor-border-strong);
  border-radius: var(--editor-radius-card);
}
.insert-demo-canvas--over {
  border-color: var(--editor-primary);
}
.insert-demo-placed {
  padding: 0.125rem 0.5rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  font-size: 0.75rem;
}
.insert-demo-empty {
  color: var(--editor-text-muted);
  font-size: 0.75rem;
}
.insert-demo-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: var(--editor-text-muted);
}
.insert-demo-preview {
  width: 1.75rem;
  height: 1.25rem;
  object-fit: contain;
}
</style>
