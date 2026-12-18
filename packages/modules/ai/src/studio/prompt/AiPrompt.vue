<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { withComponents } from '@curlytail/core/editing'
import { useStudio } from '@curlytail/editor'
import type { LibraryWorkspace } from '@curlytail/editor/host'
import type { AiService } from '../service'
import PromptBar from './PromptBar.vue'
import { createRunLog } from './runLog'
import { useNewWidgets } from './useNewWidgets'
import { useWidgetChange } from './useWidgetChange'

// The prompt in the editor: about the widget open, its answer applied through the editor's own `apply`, one step to
// undo; or for new widgets, added to the library with the samples they need, the first of them opened.
const props = defineProps<{ workspace?: LibraryWorkspace }>()
const studio = useStudio()
const ai = studio.service<AiService>('ai')!
const log = createRunLog()
const prompt = reactive(
  usePrompt({
    kit: () => withComponents(studio.kit, studio.widgets),
    definition: computed(() => studio.selected),
    variant: computed(() => studio.pinned ?? 'base'),
    apply: (next) => studio.apply(next),
    call: () => ai.call('changeWidget'),
    log,
    guide: () => ai.guide,
  }),
)
const newWidgets = reactive(
  useNewWidgets({
    kit: () => studio.kit,
    samples: () => studio.samples,
    sampleKey: props.workspace?.sampleKey ?? ((sample) => (sample as { id?: unknown } | undefined)?.id),
    setSamples: (list) => studio.setSamples(list),
    widgets: computed(() => studio.widgets),
    setWidgets: (list) => studio.setWidgets(list),
    look: { vars: () => studio.vars, setVars: (vars) => studio.setVars(vars) },
    samplesUrls: () => props.workspace?.feeds?.value.map((feed) => feed.url) ?? [],
    kitSamples: () => props.workspace?.kitSamples ?? [],
    reference: () => studio.selected,
    call: () => ai.call('generateWidgets'),
    log,
    guide: () => ai.guide,
  }),
)
watch(
  () => newWidgets.review,
  (waiting) => waiting?.widgets[0] && studio.select(waiting.widgets[0]),
)

// With no widget open, new ones are all there is to ask for.
const makingChosen = ref(false)
const canMake = computed(() => newWidgets.canGenerate)
const making = computed({
  get: () => canMake.value && (makingChosen.value || !studio.selected),
  set: (next) => (makingChosen.value = next),
})
</script>

<template>
  <PromptBar
    v-if="ai.bar.open && (studio.selected || canMake)"
    v-model:making="making"
    :asker="making ? newWidgets : widgetChange"
    :reviewers="{ change: widgetChange, widgets: newWidgets }"
    :switchable="!!studio.selected && canMake"
    :draft="ai.bar.draft"
    :app="workspace?.app"
    @draft-used="ai.bar.draft = ''"
    @close="ai.close()"
  />
</template>
