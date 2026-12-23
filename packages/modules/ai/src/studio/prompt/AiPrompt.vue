<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { withComponents } from '@curlytail/core/editing'
import { useEditor } from '@curlytail/editor'
import type { LibraryWorkspace } from '@curlytail/editor/host'
import { aiOf } from '../service'
import PromptBar from './PromptBar.vue'
import { createRunLog } from './runLog'
import { useNewWidgets } from './useNewWidgets'
import { useWidgetChange } from './useWidgetChange'

// The prompt in the editor, over the open widget or the library.
const props = defineProps<{ workspace?: LibraryWorkspace }>()
const editor = useEditor()
const ai = aiOf(editor)
const log = createRunLog()
const widgetChange = reactive(
  useWidgetChange({
    kit: () => withComponents(editor.kit, editor.widgets),
    definition: computed(() => editor.selected),
    variant: computed(() => editor.pinned ?? 'base'),
    apply: (next) => editor.apply(next),
    call: () => ai.call('changeWidget'),
    log,
    guide: () => ai.guide,
  }),
)
const newWidgets = reactive(
  useNewWidgets({
    kit: () => editor.kit,
    samples: () => editor.samples,
    sampleKey: props.workspace?.sampleKey ?? ((sample) => (sample as { id?: unknown } | undefined)?.id),
    setSamples: (list) => editor.setSamples(list),
    widgets: computed(() => editor.widgets),
    setWidgets: (list) => editor.setWidgets(list),
    look: { vars: () => editor.vars, setVars: (vars) => editor.setVars(vars) },
    samplesUrls: () => props.workspace?.feeds?.value.map((feed) => feed.url) ?? [],
    kitSamples: () => props.workspace?.kitSamples ?? [],
    reference: () => editor.selected,
    call: () => ai.call('generateWidgets'),
    log,
    guide: () => ai.guide,
  }),
)
watch(
  () => newWidgets.review,
  (waiting) => waiting?.widgets[0] && editor.select(waiting.widgets[0]),
)

// With no widget open, new ones are all there is to ask for.
const makingChosen = ref(false)
const canMake = computed(() => newWidgets.canGenerate)
const making = computed({
  get: () => canMake.value && (makingChosen.value || !editor.selected),
  set: (next) => (makingChosen.value = next),
})
</script>

<template>
  <PromptBar
    v-if="ai.bar.open && (editor.selected || canMake)"
    v-model:making="making"
    :asker="making ? newWidgets : widgetChange"
    :reviewers="{ change: widgetChange, widgets: newWidgets }"
    :switchable="!!editor.selected && canMake"
    :draft="ai.bar.draft"
    :app="workspace?.app"
    @draft-used="ai.bar.draft = ''"
    @close="ai.close()"
  />
</template>
