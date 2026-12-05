<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  BaseEmpty,
  ColourField,
  EditorPanelHead,
  EditorSurface,
  EditorToolbar,
  EditorToolbarButton,
  EditorToolbarSeparator,
  EditorToolbarToggles,
  NumberField,
} from '@munsonlabs/pegboard'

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

    <EditorToolbar label="Editing" class="shapes-toolbar">
      <EditorToolbarToggles v-model="tool" :items="TOOLS" label="Tools" />
      <EditorToolbarSeparator />
      <EditorToolbarButton label="Delete" icon="i-lucide-trash-2" :disabled="selectedId === undefined" @click="deleteSelected" />
    </EditorToolbar>

    <EditorSurface as="aside" class="shapes-inspector">
      <EditorPanelHead icon="i-lucide-sliders-horizontal" label="Shape" />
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
    </EditorSurface>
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
.shapes-inspector {
  position: absolute;
  top: 0.75rem;
  inset-inline-end: 0.75rem;
  width: 15rem;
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
.shapes-toolbar {
  position: absolute;
  bottom: 0.75rem;
  left: 50%;
  translate: -50% 0;
}
</style>
