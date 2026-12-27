<script setup lang="ts">
import { computed } from 'vue'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseCaption, EditorSegmented, PromptThread } from '@curlytail/pegboard'
import { type Refinement, refinementsFor } from '../prompt/refinements'
import { type RunEntry, promptShown, runLabel, waitingRun } from '../prompt/runLog'

// What's been asked wherever the AI is asked, and how each went, step by step: Keep, Discard and Try another on what's
// waiting, a follow-up in a click on the latest answer, and, for what the kit couldn't draw, asking for it as a block on
// the Extensions page, where the studio has one.
const props = defineProps<{
  generated: {
    history: readonly RunEntry[]
    keep(entry: RunEntry): void
    discard(entry: RunEntry): void
    // Where asking again for the same makes sense.
    tryAnother?: (entry: RunEntry) => unknown
    keeping?: boolean
    // A change drawn before or after, flipped while it waits.
    showing?: 'before' | 'after'
    flip?: () => void
    // Where a follow-up can build on the answer: asks one of its refinements.
    refine?: (refinement: Refinement) => unknown
  }
  library?: string
  // In the editor's prompt, under its field, rather than in a card.
  inBar?: boolean
}>()
defineSlots<{ waiting?(props: { entry: RunEntry }): unknown }>()
const host = useHost()

const entries = computed(() => props.generated.history.map((entry) => ({ ...entry, prompt: promptShown(entry.prompt), label: runLabel(entry) })))
const waiting = computed(() => waitingRun(props.generated.history))
const refinements = (entry: RunEntry) => (props.generated.refine ? refinementsFor(entry, props.generated.history) : [])
const DECIDED = {
  kept: { icon: 'i-lucide-check', text: 'Kept' },
  discarded: { icon: 'i-lucide-undo-2', text: 'Discarded' },
  replaced: { icon: 'i-lucide-corner-left-down', text: 'Changed again below' },
}
const SHOWING = [
  { value: 'before', label: 'Before' },
  { value: 'after', label: 'After' },
]
const canBuildBlocks = computed(() => !!props.library && host.partsAt('extensions-ask').length > 0)
const buildBlock = (block: string) => host.go({ name: 'extensions', params: { library: props.library! }, query: { ask: block } })
</script>

<template>
  <PromptThread :entries="entries" :class="inBar ? 'ask-thread-bar' : 'ask-thread'">
    <template #entry="{ entry }">
      <ul v-if="entry.missing?.length && entry.status !== 'running'" class="ask-thread-missing">
        <li v-for="each in entry.missing" :key="each.what" class="ask-thread-row">
          <BaseCaption icon="i-lucide-puzzle" :text="`The kit can’t draw ${each.what} yet`" />
          <BaseButton v-if="canBuildBlocks" label="Build it as a block" size="xs" color="neutral" variant="soft" @click="buildBlock(each.block)" />
        </li>
      </ul>
      <template v-if="waiting?.id === entry.id">
        <slot name="waiting" :entry="entry" />
        <BaseCaption v-if="entry.nudge" icon="i-lucide-hand" :text="entry.nudge" role="status" class="ask-thread-nudge" />
        <div class="ask-thread-row">
          <EditorSegmented
            v-if="generated.showing && generated.flip"
            :model-value="generated.showing"
            label="Show the widget"
            :items="SHOWING"
            size="sm"
            @update:model-value="generated.flip()"
          />
          <BaseButton label="Keep" icon="i-lucide-check" size="sm" color="neutral" :loading="generated.keeping" @click="generated.keep(entry)" />
          <BaseButton label="Discard" size="sm" color="neutral" variant="ghost" :disabled="generated.keeping" @click="generated.discard(entry)" />
          <BaseButton
            v-if="generated.tryAnother"
            label="Try another"
            icon="i-lucide-refresh-cw"
            size="sm"
            color="neutral"
            variant="ghost"
            class="ask-thread-another"
            :disabled="generated.keeping"
            @click="generated.tryAnother(entry)"
          />
        </div>
      </template>
      <BaseCaption v-else-if="entry.decision" v-bind="DECIDED[entry.decision]" />
      <div v-if="refinements(entry).length" class="ask-thread-row" role="group" aria-label="Follow up">
        <BaseButton
          v-for="refinement in refinements(entry)"
          :key="refinement.label"
          :label="refinement.label"
          :icon="refinement.icon"
          size="xs"
          color="neutral"
          variant="soft"
          :disabled="generated.keeping"
          @click="generated.refine!(refinement)"
        />
      </div>
    </template>
  </PromptThread>
</template>

<style scoped>
.ask-thread {
  max-height: 22rem;
  margin-top: 0.75rem;
  padding-inline: 0;
}
.ask-thread-bar {
  max-height: 40vh;
  border-top: 1px solid var(--editor-border);
}
.ask-thread-missing {
  display: grid;
  gap: 0.375rem;
}
.ask-thread-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.ask-thread-another {
  margin-inline-start: auto;
}
.ask-thread-nudge {
  color: var(--editor-warning);
}
</style>
