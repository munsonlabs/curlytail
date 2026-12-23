<script setup lang="ts">
import { useEditor } from '@curlytail/editor'
import { AiMark, BaseButton, BaseTooltip, EditorPill, useShortcuts } from '@curlytail/pegboard'
import { aiOf } from '../service'

// Ask AI, top centre in a pill of its own: the prompt grows out of it (`morph`), so while it's open the pill isn't what
// morphs. One of the top bars the editor folds to fit; short of room, the mark alone, its words in the tooltip.
const editor = useEditor()
const ai = aiOf(editor)
const toggle = () => (ai.bar.open ? ai.close() : ai.ask())

useShortcuts([{ keys: ['meta', 'j'], run: toggle, whileTyping: true }])
</script>

<template>
  <EditorPill data-top-bar :data-morph="ai.bar.open ? undefined : ''">
    <BaseTooltip text="Ask for a change to this widget, or for new ones" :kbds="['meta', 'j']">
      <BaseButton
        data-tour="prompt"
        size="md"
        color="neutral"
        variant="ghost"
        class="ask-button"
        :class="ai.bar.open && 'ask-button-open'"
        aria-label="Ask AI"
        :aria-expanded="ai.bar.open"
        @click="toggle"
      >
        <AiMark />
        <template v-if="editor.compact < 1">Ask AI</template>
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
