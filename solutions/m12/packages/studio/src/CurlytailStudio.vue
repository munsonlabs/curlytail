<script setup>
import { computed, watch } from 'vue'
import StudioCanvas from './canvas/StudioCanvas.vue'
import { sampleFor } from './canvas/sampleFor.js'
import JsonPanel from './json/JsonPanel.vue'
import IssuesList from './json/IssuesList.vue'
import PropsPanel from './props/PropsPanel.vue'
import { createStudio, provideStudio } from './state/createStudio.js'

defineOptions({ name: 'CurlytailStudio' })

/**
 * A studio for a kit's widgets: pick one, see it drawn with a sample, click a block to edit its props, or edit its
 * JSON, and see what's wrong with it as you go. The app keeps the widgets: each edit is a new list, `update:widgets`.
 */
const props = defineProps({
  kit: { type: Object, required: true },
  widgets: { type: Array, required: true },
  /** Data to draw widgets with: each is drawn with the first its `match` takes. */
  samples: { type: Array, default: () => [] },
  selectedId: { type: String, default: undefined },
})
const emit = defineEmits(['update:widgets', 'update:selectedId'])

const studio = createStudio({ kit: props.kit, widgets: props.widgets, selectedId: props.selectedId })
provideStudio(studio)
watch(
  () => studio.widgets,
  (widgets) => emit('update:widgets', widgets),
)
watch(
  () => studio.selectedId,
  (id) => emit('update:selectedId', id),
)

const sample = computed(() => sampleFor(studio.selected, props.samples))
</script>

<template>
  <div class="studio">
    <header class="studio-bar">
      <select class="studio-widgets" aria-label="Widget" :value="studio.selectedId" @change="studio.select($event.target.value)">
        <option v-for="widget in studio.widgets" :key="widget.id" :value="widget.id">{{ widget.name ?? widget.id }}</option>
      </select>
      <button type="button" class="studio-undo" :disabled="!studio.canUndo" @click="studio.undo">Undo</button>
      <button type="button" class="studio-redo" :disabled="!studio.canRedo" @click="studio.redo">Redo</button>
    </header>
    <StudioCanvas :data="sample" />
    <aside class="studio-side">
      <PropsPanel />
      <IssuesList />
      <JsonPanel />
    </aside>
  </div>
</template>

<style scoped>
.studio {
  display: grid;
  grid-template-columns: 1fr 340px;
  grid-template-rows: auto 1fr;
  height: 100%;
  min-height: 100vh;
  font-family: system-ui, sans-serif;
}
.studio-bar {
  display: flex;
  grid-column: 1 / -1;
  gap: 8px;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #e4e4e7;
}
.studio-widgets {
  margin-right: auto;
}
.studio-side {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 16px;
  border-left: 1px solid #e4e4e7;
  overflow: auto;
}
</style>
