<script setup lang="ts">
import { computed, reactive } from 'vue'
import { withComponents } from '@curlytail/core/editing'
import { useStudio } from '@curlytail/editor'
import type { AiService } from '../service'
import PromptBar from './PromptBar.vue'
import { createRunLog } from './runLog'
import { usePrompt } from './usePrompt'

// The prompt in the editor, about the widget open: what's asked goes to the AI connected, and its answer is applied
// through the editor's own `apply`, one step to undo.
const studio = useStudio()
const ai = studio.service<AiService>('ai')!
const prompt = reactive(
  usePrompt({
    kit: () => withComponents(studio.kit, studio.widgets),
    definition: computed(() => studio.selected),
    variant: computed(() => studio.pinned ?? 'base'),
    apply: (next) => studio.apply(next),
    call: () => ai.call('generate'),
    log: createRunLog(),
    guide: () => ai.guide,
  }),
)
</script>

<template>
  <PromptBar
    v-if="ai.prompt.open && studio.selected"
    :prompt="prompt"
    :draft="ai.prompt.draft"
    @draft-used="ai.prompt.draft = ''"
    @close="ai.close()"
  />
</template>
