<script setup lang="ts">
import type { Definition } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, useAction, useNotify, useToaster } from '@curlytail/pegboard'
import { askForSample } from '../../requests/index'
import type { AiService } from '../service'
import { libraryForAi } from './libraryForAi'

const props = defineProps<{ library: string; definition: Definition; drafts: readonly Definition[] }>()
const host = useHost()
const notify = useNotify()
const toast = useToaster()
const ai = host.service<AiService>('ai')!
void ai.checkOwn()
const workspace = host.workspaceFor(props.library)!

const make = useAction(async () => {
  const generate = ai.call('generateSample')
  if (!generate) return
  const forAi = libraryForAi(workspace, () => props.drafts)
  try {
    const samples = forAi.samples()
    const sample = await askForSample(generate, {
      kit: forAi.kit(),
      definition: props.definition,
      widgets: props.drafts,
      samples,
      sampleKey: forAi.sampleKey,
      guide: ai.guide,
    })
    await forAi.setSamples([...samples, sample])
    toast.add({ title: `A sample for ${props.definition.name ?? props.definition.id}`, icon: 'i-lucide-sparkles' })
  } catch (error) {
    notify.failed(error)
  }
})
</script>

<template>
  <BaseButton
    v-if="ai.answering.value === 'yes' && host.access.can('editor', library)"
    label="Make a sample"
    icon="i-lucide-sparkles"
    size="xs"
    color="neutral"
    variant="soft"
    :loading="make.running"
    @click="make.run"
  />
</template>
