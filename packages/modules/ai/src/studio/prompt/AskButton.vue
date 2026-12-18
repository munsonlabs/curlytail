<script setup lang="ts">
import { useStudio } from '@curlytail/editor'
import { AiMark, BaseButton, BaseTooltip, EditorPill, useShortcuts } from '@curlytail/pegboard'
import type { AiService } from '../service'

// Ask AI, top centre in a pill of its own: the prompt grows out of it (`morph`), so while it's open the pill isn't what
// morphs. One of the top bars the studio folds to fit; short of room, the mark alone, its words in the tooltip.
const studio = useStudio()
const ai = studio.service<AiService>('ai')!
const toggle = () => (ai.prompt.open ? ai.close() : ai.ask())

useShortcuts([{ keys: ['meta', 'j'], run: toggle, whileTyping: true }])
</script>

<template>
  <EditorPill data-top-bar :data-morph="ai.prompt.open ? undefined : ''">
    <BaseTooltip text="Ask for a change to this widget, or for new ones" :kbds="['meta', 'j']">
      <BaseButton
        data-tour="prompt"
        size="md"
        color="neutral"
        variant="ghost"
        class="ask-button"
        :class="ai.prompt.open && 'ask-button-open'"
        aria-label="Ask AI"
        :aria-expanded="ai.prompt.open"
        @click="toggle"
      >
        <AiMark />
        <template v-if="studio.compact < 1">Ask AI</template>
      </BaseButton>
    </BaseTooltip>
  </EditorPill>
</template>

<style scoped>
.ask-button {
  gap: 0.4375rem;
  padding-inline: 0.375rem 0.625rem;
  font-weight: 500;
}
.ask-button-open {
  background-color: var(--editor-field);
}
</style>
