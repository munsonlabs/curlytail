<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { Widget } from '@curlytail/core'
import { BaseEmpty, SelectionFrame } from '@curlytail/pegboard'
import { pickedNode } from './pickedNode'
import { useStudio } from '../state/createStudio'

defineProps<{ data?: unknown }>()
const studio = useStudio()
const canvas = useTemplateRef<HTMLElement>('canvas')
onMounted(() => (studio.canvas = canvas.value ?? undefined))
onBeforeUnmount(() => (studio.canvas = undefined))

// In the capture phase, before any block hears it: while selecting, a click picks its node and never runs its action.
function pick(event: MouseEvent) {
  if (studio.pointer !== 'select') return
  const picked = pickedNode(event.target)
  if (!picked) return
  event.stopPropagation()
  event.preventDefault()
  if (picked.widgetId && picked.widgetId !== studio.selectedId && studio.widgets.some((widget) => widget.id === picked.widgetId))
    studio.select(picked.widgetId)
  studio.selectNode(picked.nodeId)
}

const hover = (event: MouseEvent) => (studio.hovered = pickedNode(event.target)?.nodeId)

// The widget draws the node, not this component, so the frame finds it by its id, as often as it's drawn.
const pickedElements = () => (studio.node && canvas.value ? [...canvas.value.querySelectorAll(`[data-node-id=${JSON.stringify(studio.node)}]`)] : [])
</script>

<template>
  <div
    ref="canvas"
    class="studio-canvas"
    :data-pointer="studio.pointer"
    @click.capture="pick"
    @mouseover="hover"
    @mouseleave="studio.hovered = undefined"
  >
    <slot>
      <div v-if="studio.selected" class="studio-canvas-widget"><Widget :kit="studio.kit" :definition="studio.selected" :data="data" /></div>
      <BaseEmpty v-else class="studio-canvas-empty" description="No widget open." variant="none" size="sm" />
    </slot>
    <SelectionFrame :id="studio.node" :elements="pickedElements" :label="studio.selectedNode?.type" :detail="studio.node" :hidden="!studio.node" />
  </div>
</template>

<style scoped>
.studio-canvas[data-pointer='select'] :deep([data-node-id]) {
  cursor: pointer;
}

.studio-canvas-widget {
  max-width: 26rem;
  margin-inline: auto;
}
</style>
