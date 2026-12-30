<script setup lang="ts">
import { computed } from 'vue'
import { BasePopover, EditorSheet, useNarrowScreen, usePageRoom } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import SlotFields from './SlotFields.vue'
import { slotCell } from './slotBox'

defineProps<{ hidden?: boolean }>()
const editor = useLayoutEditor()
const narrow = useNarrowScreen()

// A hidden slot draws no cell, so its popover stays where it was.
let last = new DOMRect()
const reference = computed(() => {
  const id = editor.selected
  void [editor.layout, editor.breakpoint, editor.pinned]
  if (!id) return undefined
  return {
    getBoundingClientRect: () => {
      const canvas = editor.canvas
      last = (canvas && slotCell(canvas, id)?.getBoundingClientRect()) ?? last
      return last
    },
  }
})
const open = computed({
  get: () => !!editor.selected,
  set: (value) => !value && (editor.selected = undefined),
})
const close = () => (editor.selected = undefined)
// Beside the slot where there's room, else under it: never flipped over the panels at its start.
const POPOVER_WIDTH = 340
const room = usePageRoom()
const side = computed(() => {
  void reference.value
  const right = reference.value?.getBoundingClientRect().right ?? 0
  return right + POPOVER_WIDTH < room.value.right ? 'right' : 'bottom'
})
</script>

<template>
  <EditorSheet v-if="narrow" v-model:open="open" title="Slot" :modal="false">
    <template #body>
      <SlotFields v-if="editor.selected && !hidden" :id="editor.selected" :closable="false" @close="close" />
    </template>
  </EditorSheet>
  <BasePopover
    v-else
    :open="!!editor.selected && !hidden"
    :reference="reference"
    :dismissible="false"
    :content="{
      side,
      align: side === 'right' ? 'start' : 'end',
      sideOffset: 14,
      collisionPadding: 16,
      onOpenAutoFocus: (event: Event) => event.preventDefault(),
    }"
  >
    <template #content>
      <SlotFields v-if="editor.selected" :id="editor.selected" class="slot-popover" @close="close" />
    </template>
  </BasePopover>
</template>

<style scoped>
.slot-popover {
  width: 20rem;
  max-height: min(75vh, 44rem);
}
</style>
