<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { AiRing, BaseKbd, EditorSurface, PromptField, PromptSuggestions } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SUGGESTIONS = ['A card for live scores', 'A quote card', 'A list of the five newest']
const CHANGES = [
  { icon: 'i-lucide-moon', text: 'Add a variant for dark mode' },
  { icon: 'i-lucide-accessibility', text: 'Fix what a screen reader would miss' },
]

const asked = ref('')
const change = ref('')
const note = ref('')
const running = ref(false)
const sent = ref('')
let answer: ReturnType<typeof setTimeout> | undefined

// Stands in for the AI: it "runs" for a few seconds, unless it's stopped.
function send(text: string) {
  sent.value = text
  running.value = true
  answer = setTimeout(() => (running.value = false), 3000)
}
function stop() {
  clearTimeout(answer)
  running.value = false
}
onBeforeUnmount(() => clearTimeout(answer))
</script>

<template>
  <SpecimenSheet class="prompt-demo">
    <SpecimenRow label="A card on a page, with things to ask under it">
      <PromptField
        v-model="asked"
        label="What to make"
        action="Make it"
        placeholder="Describe a widget to make"
        :running="running"
        class="prompt-demo-wide"
        @send="send"
        @stop="stop"
      >
        <template #after>
          <PromptSuggestions :items="SUGGESTIONS" class="prompt-demo-suggestions" @pick="asked = $event" />
        </template>
      </PromptField>
      <p v-if="sent" class="prompt-demo-sent" aria-live="polite">{{ running ? 'Making' : 'Made' }}: {{ sent }}</p>
    </SpecimenRow>

    <SpecimenRow label="Inline, in a floating surface">
      <EditorSurface float class="prompt-demo-surface">
        <PromptField
          v-model="change"
          variant="inline"
          label="Prompt"
          action="Generate"
          placeholder="Describe a change"
          :running="running"
          @send="send"
          @stop="stop"
        >
          <template #below>
            <PromptSuggestions v-if="!change" :items="CHANGES" align="start" @pick="change = $event" />
          </template>
          <template #foot>
            <span class="prompt-demo-hint"><BaseKbd value="@" variant="soft" /> names an element</span>
          </template>
        </PromptField>
      </EditorSurface>
    </SpecimenRow>

    <SpecimenRow label="While what asks loads, as tall as it will be">
      <PromptField loading class="prompt-demo-wide" />
    </SpecimenRow>

    <SpecimenRow label="The AI’s ring, round any field while it’s focused">
      <AiRing class="prompt-demo-wide">
        <textarea v-model="note" class="prompt-demo-ring" aria-label="A note for the AI" placeholder="A note for the AI" />
      </AiRing>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.prompt-demo {
  width: min(36rem, 100%);
  justify-items: stretch;
}
.prompt-demo-wide {
  width: 100%;
}
.prompt-demo-suggestions {
  margin-top: 0.875rem;
}
.prompt-demo-sent {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
.prompt-demo-surface {
  width: min(28.75rem, 100%);
}
.prompt-demo-hint {
  display: flex;
  align-items: center;
  gap: 0.3125rem;
  font-size: 0.6875rem;
  color: var(--editor-text-muted);
}
.prompt-demo-ring {
  display: block;
  width: 100%;
  border-radius: 0.5625rem;
  background: var(--editor-surface);
  padding: 0.625rem;
  font-size: 0.8125rem;
  resize: none;
  outline: none;
}
</style>
