<script setup lang="ts">
import { useStudio } from '@curlytail/editor'
import { EditorPanelHead } from '@curlytail/pegboard'
import { DockPlaceButton, startPanelDrag } from '@curlytail/pegboard/docks'

defineProps<{ icon: string }>()
const studio = useStudio()
// Its head drags it as a panel's own head would, but for what's on it.
const drag = (event: PointerEvent) => !(event.target as Element).closest('button') && startPanelDrag(studio.docks, 'design', event)
</script>

<template>
  <EditorPanelHead :icon="icon" class="design-head" @pointerdown="drag">
    <slot />
    <template #actions>
      <slot name="actions" />
      <DockPlaceButton id="design" :docks="studio.docks" />
    </template>
  </EditorPanelHead>
</template>

<style scoped>
.design-head {
  cursor: grab;
}
</style>
