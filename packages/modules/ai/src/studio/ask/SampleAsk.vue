<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { Definition } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BasePopover, useToaster } from '@curlytail/pegboard'
import { type SampleAnswer, checkSample, sampleRequest } from '../../requests/index'
import { createRunLog } from '../prompt/runLog'
import { useGenerated } from '../prompt/useGenerated'
import { aiOf } from '../service'
import AskThread from './AskThread.vue'
import { libraryForAi } from './libraryForAi'

// Generate a sample, on a widget's card with none: its steps beside it while it's asked. Saved, the card draws it and
// this goes with the card's empty state, so Discard is on the toast that says so.
const props = defineProps<{ library: string; definition: Definition; drafts: readonly Definition[] }>()
const host = useHost()
const toast = useToaster()
const ai = aiOf(host)
void ai.checkOwn()
const forAi = libraryForAi(host.workspaceFor(props.library)!, () => props.drafts)
const log = createRunLog()
// Nothing waits here to be kept: the toast puts the samples back, so leaving the page needn't ask.
const making = reactive(useGenerated<never>({ call: () => ai.call('generateSample'), log, putBack: () => {} }))
const open = ref(false)
const name = props.definition.name ?? props.definition.id

async function generate() {
  if (making.running) return
  open.value = true
  const samples = forAi.samples()
  const asked = { kit: forAi.kit(), definition: props.definition, widgets: props.drafts, samples, sampleKey: forAi.sampleKey, guide: ai.guide }
  await making.ask<SampleAnswer, unknown>(log.start({ mode: 'sample', prompt: `A sample for ${name}`, about: name }), {
    noAi: 'No AI is connected to ask for a sample.',
    firstStep: 'Writing a sample',
    request: (attempt) => sampleRequest({ ...asked, attempt }),
    check: (answer) => checkSample(asked, answer),
    accept: async (sample) => {
      await forAi.setSamples([...samples, sample])
      toast.add({
        title: `A sample for ${name}`,
        icon: 'i-lucide-sparkles',
        actions: [{ label: 'Discard', color: 'neutral', variant: 'soft', onClick: () => void forAi.setSamples(samples) }],
      })
      return { summary: 'Saved with the library’s samples.' }
    },
  })
}
</script>

<template>
  <BasePopover v-if="ai.answering.value === 'yes' && host.access.can('editor', library)" v-model:open="open" :content="{ side: 'top' }">
    <template #anchor>
      <BaseButton
        label="Generate a sample"
        icon="i-lucide-sparkles"
        size="xs"
        color="neutral"
        variant="soft"
        :loading="making.running"
        @click="generate"
      />
    </template>
    <template #content>
      <div class="sample-ask">
        <AskThread :generated="making" />
        <BaseButton v-if="making.running" label="Stop" icon="i-lucide-square" size="xs" color="neutral" variant="soft" @click="making.stop" />
      </div>
    </template>
  </BasePopover>
</template>

<style scoped>
.sample-ask {
  display: grid;
  width: min(20rem, calc(100vw - 2rem));
  justify-items: start;
  gap: 0.5rem;
  padding: 0.75rem;
}
</style>
