<script setup lang="ts">
import { useEditor } from '@curlytail/editor'
import { EditorPanelHead } from '@curlytail/pegboard'
import { DockPlaceButton, startPanelDrag } from '@curlytail/pegboard/docks'

defineProps<{ icon: string }>()
const editor = useEditor()
// Its head drags it as a panel's own head would, but for what's on it.
const drag = (event: PointerEvent) => !(event.target as Element).closest('button') && startPanelDrag(editor.docks, 'design', event)
</script>

<template>
  <EditorPanelHead :icon="icon" class="design-head" @pointerdown="drag">
    <slot />
    <template #actions>
      <slot name="actions" />
      <DockPlaceButton id="design" :docks="editor.docks" />
    </template>
  </EditorPanelHead>
</template>

<style scoped>
.design-head {
  cursor: grab;
}
</style>
