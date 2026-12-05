<script setup lang="ts">
import { computed, ref } from 'vue'
import { createReusableTemplate } from '@vueuse/core'
import {
  BaseEmpty,
  ColourField,
  EditorToolbar,
  EditorToolbarButton,
  EditorToolbarSeparator,
  EditorToolbarToggles,
  NumberField,
} from '@munsonlabs/pegboard'
import { DockDropZones, DockGroup, DockSheet, DockSide, useDocks } from '@munsonlabs/pegboard/docks'

interface Shape {
  id: number
  kind: 'square' | 'circle'
  x: number
  y: number
  size: number
  fill: string
}

const shapes = ref<Shape[]>([
  { id: 1, kind: 'square', x: 120, y: 120, size: 112, fill: '#f59e0b' },
  { id: 2, kind: 'circle', x: 300, y: 180, size: 96, fill: '#10b981' },
])
const selectedId = ref<number>()
const selected = computed(() => shapes.value.find((shape) => shape.id === selectedId.value))
let nextId = 3

const tool = ref('select')
const TOOLS = [
  { value: 'select', label: 'Select', icon: 'i-lucide-mouse-pointer-2' },
  { value: 'square', label: 'Square', icon: 'i-lucide-square' },
  { value: 'circle', label: 'Circle', icon: 'i-lucide-circle' },
]

// A click on the empty canvas puts down the shape the tool draws, or, with Select, selects nothing.
function clickCanvas(event: MouseEvent) {
  if (tool.value === 'select') {
    selectedId.value = undefined
    return
  }
  const canvas = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const size = 96
  const kind = tool.value === 'circle' ? 'circle' : 'square'
  shapes.value.push({ id: nextId, kind, x: event.clientX - canvas.left - size / 2, y: event.clientY - canvas.top - size / 2, size, fill: '#6366f1' })
  selectedId.value = nextId++
  tool.value = 'select'
}

const SWATCHES = ['#f59e0b', '#10b981', '#6366f1', '#ef4444', '#0f172a']

// Layers at the start, the shape at the end: drag a panel's head to move it, and where it is is remembered.
const PANELS = [
  { id: 'layers', label: 'Layers', icon: 'i-lucide-layers', side: 'start', fit: true, open: true },
  { id: 'shape', label: 'Shape', icon: 'i-lucide-sliders-horizontal', side: 'end', fit: true, open: true },
] as const
const docks = useDocks({ storageKey: 'shapes-editor', widths: { start: 13, end: 15 }, panels: [...PANELS] })
// What's between the sides keeps clear of them: the start side is on the left, and right to left on the right.
const between = computed(() => ({ insetInlineStart: docks.inset.value.start, insetInlineEnd: docks.inset.value.end }))

// A panel's contents, drawn beside the canvas or, on a phone, in the sheet.
const [DefinePanel, ReusePanel] = createReusableTemplate<{ id: string }>()

// A number field's value is `string | number`, a string only when it has a unit: these have none.
function change(key: 'x' | 'y' | 'size', value: string | number) {
  if (selected.value) selected.value[key] = Number(value)
}

function deleteSelected() {
  shapes.value = shapes.value.filter((shape) => shape.id !== selectedId.value)
  selectedId.value = undefined
}
</script>

<template>
  <div class="shapes-editor">
    <div class="shapes-canvas editor-stage" @click.self="clickCanvas">
      <button
        v-for="shape in shapes"
        :key="shape.id"
        class="shapes-shape"
        :data-kind="shape.kind"
        :aria-pressed="shape.id === selectedId"
        :aria-label="`${shape.kind} ${shape.id}`"
        :style="{ left: `${shape.x}px`, top: `${shape.y}px`, width: `${shape.size}px`, height: `${shape.size}px`, background: shape.fill }"
        @click="selectedId = shape.id"
      />
    </div>

    <div class="shapes-toolbar-row" :style="between">
      <EditorToolbar label="Editing">
        <EditorToolbarToggles v-model="tool" :items="TOOLS" label="Tools" />
        <EditorToolbarSeparator />
        <EditorToolbarButton label="Delete" icon="i-lucide-trash-2" :disabled="selectedId === undefined" @click="deleteSelected" />
        <EditorToolbarSeparator />
        <EditorToolbarButton v-for="panel in PANELS" :key="panel.id" :label="panel.label" :icon="panel.icon" @click="docks.togglePanel(panel.id)" />
      </EditorToolbar>
    </div>

    <DefinePanel v-slot="{ id }">
      <ul v-if="id === 'layers'" class="shapes-layers">
        <li v-for="shape in shapes" :key="shape.id">
          <button class="shapes-layer" :aria-pressed="shape.id === selectedId" @click="selectedId = shape.id">
            <span class="shapes-layer-swatch" :data-kind="shape.kind" :style="{ background: shape.fill }" />
            {{ shape.kind }} {{ shape.id }}
          </button>
        </li>
      </ul>
      <template v-else>
        <div v-if="selected" class="shapes-fields editor-fields">
          <NumberField :model-value="selected.x" label="X" name="Left" @update:model-value="(value) => change('x', value)" />
          <NumberField :model-value="selected.y" label="Y" name="Top" @update:model-value="(value) => change('y', value)" />
          <NumberField
            :model-value="selected.size"
            label="Size"
            :min="16"
            class="shapes-field-wide"
            @update:model-value="(value) => change('size', value)"
          />
          <ColourField v-model="selected.fill" :swatches="SWATCHES" label="Fill" class="shapes-field-wide" />
        </div>
        <BaseEmpty v-else icon="i-lucide-mouse-pointer-2" description="Select a shape to change it." variant="none" size="sm" />
      </template>
    </DefinePanel>

    <DockSide v-for="side in ['start', 'end']" :key="side" :docks="docks" :side="side" class="shapes-side" :class="`shapes-side--${side}`">
      <template #group="{ group }">
        <DockGroup :docks="docks" :group="group">
          <template #default="{ panel }"><ReusePanel :id="panel.id" /></template>
        </DockGroup>
      </template>
    </DockSide>
    <DockDropZones :docks="docks" />
    <DockSheet :docks="docks">
      <template #default="{ panel }"><ReusePanel :id="panel.id" /></template>
    </DockSheet>
  </div>
</template>

<style scoped>
/* The editor fills its parent: give that the page's height (`height: 100dvh`). */
.shapes-editor {
  position: relative;
  height: 100%;
  overflow: hidden;
}
.shapes-canvas {
  position: absolute;
  inset: 0;
}
.shapes-shape {
  position: absolute;
  border-radius: var(--editor-radius-card);
  cursor: pointer;
}
.shapes-shape[data-kind='circle'] {
  border-radius: 50%;
}
.shapes-shape[aria-pressed='true'] {
  outline: 2px solid var(--editor-primary);
  outline-offset: 3px;
}
.shapes-side {
  position: absolute;
  top: 0.75rem;
  bottom: 0.75rem;
}
.shapes-side--start {
  inset-inline-start: 0.75rem;
}
.shapes-side--end {
  inset-inline-end: 0.75rem;
}
.shapes-layers {
  display: grid;
  gap: 0.125rem;
  padding: 0.375rem;
}
.shapes-layer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.375rem 0.5rem;
  border-radius: var(--editor-radius-control);
  font-size: 0.8125rem;
  text-transform: capitalize;
  cursor: pointer;
}
.shapes-layer:hover {
  background: var(--editor-field);
}
.shapes-layer[aria-pressed='true'] {
  background: var(--editor-primary-soft);
  color: var(--editor-primary);
}
.shapes-layer-swatch {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: var(--editor-radius-base);
}
.shapes-layer-swatch[data-kind='circle'] {
  border-radius: 50%;
}
.shapes-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  padding: 0.75rem;
}
.shapes-field-wide {
  grid-column: 1 / -1;
}
.shapes-toolbar-row {
  position: absolute;
  bottom: 0.75rem;
  display: flex;
  justify-content: center;
  pointer-events: none;
}
.shapes-toolbar-row > * {
  pointer-events: auto;
}
</style>
