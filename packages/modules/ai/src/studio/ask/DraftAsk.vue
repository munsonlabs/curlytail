<script setup lang="ts">
import type { Definition } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseTooltip } from '@curlytail/pegboard'
import type { AiService } from '../service'

// On a widget's card on the overview: the editor opened on it with the prompt already open, to ask for a change.
const props = defineProps<{ library: string; definition: Definition }>()
const host = useHost()
const ai = host.service<AiService>('ai')!
void ai.checkOwn()

function askAboutIt() {
  ai.ask()
  void host.go({ name: 'edit', params: { library: props.library, widget: props.definition.id } })
}
</script>

<template>
  <BaseTooltip v-if="ai.answering.value === 'yes' && host.access.can('editor', library)" text="Ask for a change to it">
    <BaseButton icon="i-lucide-sparkles" size="xs" color="neutral" variant="ghost" aria-label="Ask for a change to it" @click="askAboutIt" />
  </BaseTooltip>
</template>
