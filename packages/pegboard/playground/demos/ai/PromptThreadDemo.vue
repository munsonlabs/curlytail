<script setup lang="ts">
import { ref } from 'vue'
import { AiOrb, BaseButton, EditorSurface, PromptThread } from '@curlytail/pegboard'
import type { PromptThreadEntry } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const started = Date.now()
const entries = ref<PromptThreadEntry[]>([
  {
    id: 1,
    prompt: 'A compact version for a sidebar, the title on two lines',
    status: 'done',
    at: started - 60_000,
    endedAt: started - 48_000,
    label: 'Changing Card',
    steps: [
      { label: 'Asking the AI', detail: 'a tweak: the quick model', state: 'done' },
      { label: 'Checking the edits against the kit', detail: '3 edits', state: 'done' },
    ],
    note: 'Added a Compact variant with the title clamped to two lines.',
    summary: '1 changed, widget settings changed.',
  },
  {
    id: 2,
    prompt: 'Use the brand’s purple for the byline',
    status: 'failed',
    at: started - 40_000,
    endedAt: started - 4_000,
    label: 'Changing Card',
    steps: [
      { label: 'Asking the AI', state: 'done' },
      { label: 'Asking again (2 of 3)', detail: 'Didn’t fit: #byline has no prop “colour”', state: 'failed' },
    ],
    note: 'Gave up after 3 tries:\n#byline has no prop “colour”',
  },
  {
    id: 3,
    prompt: 'A louder treatment for breaking news',
    image: true,
    status: 'running',
    at: started,
    label: 'Changing Card',
    steps: [{ label: 'Asking the AI', detail: 'a tweak: the quick model', live: 'Writing the changes', state: 'active' }],
  },
])
const decided = ref<'kept' | 'discarded'>()
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A thread in a floating surface: done, failed, and one thinking">
      <EditorSurface float class="prompt-thread-demo">
        <PromptThread :entries="entries">
          <template #entry="{ entry }">
            <div v-if="entry.id === 1 && !decided" class="prompt-thread-demo-actions">
              <BaseButton label="Keep" size="sm" color="neutral" @click="decided = 'kept'" />
              <BaseButton label="Discard" size="sm" color="neutral" variant="ghost" @click="decided = 'discarded'" />
            </div>
            <p v-else-if="entry.id === 1" class="prompt-thread-demo-decided">{{ decided === 'kept' ? 'Kept' : 'Discarded' }}</p>
          </template>
        </PromptThread>
      </EditorSurface>
    </SpecimenRow>

    <SpecimenRow label="The orb">
      <SpecimenItem label="Waiting"><AiOrb /></SpecimenItem>
      <SpecimenItem label="Thinking"><AiOrb thinking /></SpecimenItem>
      <SpecimenItem label="Larger"><AiOrb class="prompt-thread-demo-orb" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.prompt-thread-demo {
  display: flex;
  max-height: 34rem;
  width: min(28.75rem, 100%);
  flex-direction: column;
}
.prompt-thread-demo-actions {
  display: flex;
  gap: 0.375rem;
}
.prompt-thread-demo-decided {
  font-size: 0.875rem;
  color: var(--editor-text-dimmed);
}
.prompt-thread-demo-orb {
  --ai-orb-size: 2rem;
}
</style>
