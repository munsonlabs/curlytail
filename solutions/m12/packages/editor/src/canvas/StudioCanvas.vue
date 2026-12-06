<script setup>
import { computed } from 'vue'
import { Widget } from '@curlytail/core'
import { useStudio } from '../state/createStudio.js'

/** The open widget, drawn with `data`: a click on it picks the node clicked, rather than running its action. */
defineProps({ data: { type: null, required: true } })
const studio = useStudio()

/** Picks the nearest node the click landed in, by the id the renderer marks it with, and keeps the click from its action. */
function pick(event) {
  const element = event.target.closest?.('[data-node-id]')
  if (!element) return
  event.stopPropagation()
  event.preventDefault()
  studio.selectNode(element.getAttribute('data-node-id'))
}

// The picked node's outline: a rule for its id, as the node is drawn by the widget, not by this component.
const outline = computed(() =>
  studio.node ? `.studio-canvas [data-node-id=${JSON.stringify(studio.node)}] { outline: 2px solid #2563eb; outline-offset: 2px; }` : '',
)
</script>

<template>
  <div class="studio-canvas" @click.capture="pick">
    <component :is="'style'">{{ outline }}</component>
    <Widget v-if="studio.selected" :kit="studio.kit" :definition="studio.selected" :data="data" />
    <p v-else class="studio-canvas-empty">No widget open.</p>
  </div>
</template>

<style scoped>
.studio-canvas {
  padding: 32px;
  background: #e4e4e7;
  overflow: auto;
}
.studio-canvas > :deep(.w-root) {
  max-width: 420px;
  margin: 0 auto;
  padding: 12px;
  border-radius: 14px;
  background: #fff;
}
.studio-canvas :deep([data-node-id]) {
  cursor: pointer;
}
.studio-canvas-empty {
  color: #71717a;
  text-align: center;
}
</style>
