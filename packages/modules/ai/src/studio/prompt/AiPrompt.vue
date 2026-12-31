<script setup lang="ts">
import { computed, ref } from 'vue'
import { useEditor } from '@curlytail/editor'
import type { LibraryWorkspace } from '@curlytail/editor/host'
import { SelectionFrame } from '@curlytail/pegboard'
import type { FontUpload } from '@curlytail/sdk/client'
import LeaveChoice from '../ask/LeaveChoice.vue'
import { aiOf } from '../service'
import PromptBar from './PromptBar.vue'
import { useEditorAsks } from './editorAsks'

// The prompt in the editor, over the open widget or the library, and the thread of all that's asked in it.
const props = defineProps<{ library: string; workspace?: LibraryWorkspace; keepFonts: (fonts: FontUpload[]) => Promise<void> }>()
const editor = useEditor()
const ai = aiOf(editor)
const { widgetChange, newWidgets, siteLook } = useEditorAsks(editor, ai, props)

// With no widget open, new ones are all there is to ask for.
const makingChosen = ref(false)
const canMake = computed(() => newWidgets.canGenerate)
const making = computed({
  get: () => canMake.value && (makingChosen.value || !editor.selected),
  set: (next) => (makingChosen.value = next),
})

const drawnNodes = (ids: readonly string[]) =>
  ids.flatMap((id) => [...(editor.canvas?.querySelectorAll(`[data-frame-focused] [data-node-id="${CSS.escape(id)}"]`) ?? [])])

// What a change waiting added or changed, marked on the canvas while it shows the change.
const marked = computed(() => (widgetChange.showing === 'after' ? (widgetChange.review?.marked ?? []) : []))
const markedElements = () => drawnNodes(marked.value)

// Where a change being asked for will land, pulsing till it's answered, stopped or failed: the node picked, else the widget.
const workingOn = computed(() => (widgetChange.running ? (editor.node ?? editor.selected?.root.id) : undefined))
const workingElements = () => drawnNodes(workingOn.value ? [workingOn.value] : [])
</script>

<template>
  <PromptBar
    v-if="ai.bar.open && (editor.selected || canMake)"
    v-model:making="making"
    :asker="making ? newWidgets : widgetChange"
    :reviewers="{ change: widgetChange, widgets: newWidgets, look: siteLook }"
    :switchable="!!editor.selected && canMake"
    :draft="ai.bar.draft"
    :ideas="ai.libraryAi(library)"
    @draft-used="ai.bar.draft = ''"
    @close="ai.close()"
  />
  <div class="ai-prompt-marked" aria-hidden="true">
    <SelectionFrame :id="marked.join()" :elements="markedElements" :scale="editor.scale" :hidden="!marked.length" />
  </div>
  <div class="ai-prompt-working" aria-hidden="true">
    <SelectionFrame :id="workingOn" :elements="workingElements" :scale="editor.scale" :hidden="!workingOn" />
  </div>
  <LeaveChoice :asks="[widgetChange, newWidgets, siteLook]" />
</template>

<style scoped>
/* Drawn over the bottom bar, where its frames, fixed to what they mark, take no room. */
.ai-prompt-marked,
.ai-prompt-working {
  display: contents;
}
/* Quieter than what's picked: what the AI changed, dashed, and where it's working, pulsing, with nothing to measure. */
.ai-prompt-marked :deep(.selection-frame-outline) {
  outline-style: dashed;
}
.ai-prompt-working :deep(.selection-frame-outline) {
  outline: 2px solid var(--editor-ai);
  animation: ai-prompt-working 1.6s ease-in-out infinite;
}
.ai-prompt-marked :deep(.selection-frame-corner),
.ai-prompt-marked :deep(.selection-frame-size),
.ai-prompt-working :deep(.selection-frame-corner),
.ai-prompt-working :deep(.selection-frame-size) {
  display: none;
}
@keyframes ai-prompt-working {
  50% {
    opacity: 0.35;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ai-prompt-working :deep(.selection-frame-outline) {
    animation: none;
  }
}
</style>
