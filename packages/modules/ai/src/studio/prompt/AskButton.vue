<script setup lang="ts">
import { useEditor } from '@curlytail/editor'
import { AiMark, BaseButton, BaseSeparator, BaseTooltip, useShortcuts } from '@curlytail/pegboard'
import { aiOf } from '../service'

// Ask AI, first in the bottom bar: the prompt grows up out of it (`morph`), so while it's open the button isn't what
// morphs. Short of room, the mark alone, its words in the tooltip.
const editor = useEditor()
const ai = aiOf(editor)
const toggle = () => (ai.bar.open ? ai.close() : ai.ask())

useShortcuts([{ keys: ['meta', 'j'], run: toggle, whileTyping: true }])
</script>

<template>
  <BaseTooltip text="Ask for a change to this widget, or for new ones" :kbds="['meta', 'j']">
    <BaseButton
      data-tour="prompt"
      :data-morph="ai.bar.open ? undefined : ''"
      color="neutral"
      variant="ghost"
      class="ask-button"
      :class="ai.bar.open && 'ask-button-open'"
      aria-label="Ask AI"
      :aria-expanded="ai.bar.open"
      @click="toggle"
    >
      <AiMark />
      <template v-if="editor.bottomCompact < 1">Ask AI</template>
    </BaseButton>
  </BaseTooltip>
  <BaseSeparator orientation="vertical" />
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
