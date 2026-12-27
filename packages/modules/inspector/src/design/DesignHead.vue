<script setup lang="ts">
import { useEditor } from '@curlytail/editor'
import { BaseButton, BaseTooltip, EditorPanelHead } from '@curlytail/pegboard'
import { DockPlaceButton, startPanelDrag } from '@curlytail/pegboard/docks'

defineProps<{ icon: string }>()
const editor = useEditor()
// Its head drags it as a panel's own head would, but for what's on it.
const drag = (event: PointerEvent) => !(event.target as Element).closest('button') && startPanelDrag(editor.docks, 'design', event)
// It draws its own head (`head: false`), so it closes itself as a panel's head would, floating or docked.
const close = () => (editor.docks.panels.design = false)
</script>

<template>
  <EditorPanelHead :icon="icon" class="design-head" @pointerdown="drag">
    <slot />
    <template #actions>
      <slot name="actions" />
      <DockPlaceButton id="design" :docks="editor.docks" />
      <BaseTooltip text="Close" :kbds="['D']">
        <BaseButton icon="i-lucide-x" size="xs" color="neutral" variant="ghost" aria-label="Close Design" @click="close" />
      </BaseTooltip>
    </template>
  </EditorPanelHead>
</template>

<style scoped>
.design-head {
  cursor: grab;
}
</style>
