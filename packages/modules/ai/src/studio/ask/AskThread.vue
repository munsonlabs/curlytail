<script setup lang="ts">
import { computed } from 'vue'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseCaption, PromptThread } from '@curlytail/pegboard'
import { type RunEntry, runLabel } from '../prompt/runLog'

// What an ask box has asked and how each went, with Keep and Discard on what's waiting, and, for what the kit couldn't
// draw, asking for it as a block on the library's Extensions page, where the studio has one.
const props = defineProps<{
  asking: { history: RunEntry[]; keep(): void; discard(): void }
  library?: string
}>()
const host = useHost()

const entries = computed(() => props.asking.history.map((entry) => ({ ...entry, label: runLabel(entry) })))
const waiting = computed(() => props.asking.history.findLast((entry) => entry.status === 'done' && entry.changes && !entry.decision))
const runOf = (id: string | number) => props.asking.history.find((entry) => entry.id === id)!
const canBuildBlocks = computed(() => !!props.library && host.partsAt('extensions-ask').length > 0)
const buildBlock = (block: string) => host.go({ name: 'extensions', params: { library: props.library! }, query: { ask: block } })
</script>

<template>
  <PromptThread :entries="entries" class="ask-thread">
    <template #entry="{ entry }">
      <ul v-if="runOf(entry.id).missing?.length && entry.status !== 'running'" class="ask-thread-missing">
        <li v-for="each in runOf(entry.id).missing" :key="each.what" class="ask-thread-row">
          <BaseCaption icon="i-lucide-puzzle" :text="`The kit can’t draw ${each.what} yet`" />
          <BaseButton v-if="canBuildBlocks" label="Build it as a block" size="xs" color="neutral" variant="soft" @click="buildBlock(each.block)" />
        </li>
      </ul>
      <div v-if="waiting?.id === entry.id" class="ask-thread-row">
        <BaseButton label="Keep" size="sm" color="neutral" @click="asking.keep()" />
        <BaseButton label="Discard" size="sm" color="neutral" variant="ghost" @click="asking.discard()" />
      </div>
      <BaseCaption
        v-else-if="runOf(entry.id).decision"
        :icon="runOf(entry.id).decision === 'kept' ? 'i-lucide-check' : 'i-lucide-undo-2'"
        :text="runOf(entry.id).decision === 'kept' ? 'Kept' : 'Discarded'"
      />
    </template>
  </PromptThread>
</template>

<style scoped>
.ask-thread {
  max-height: 22rem;
  margin-top: 0.75rem;
  padding-inline: 0;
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
</style>
