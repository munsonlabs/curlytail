<script setup lang="ts">
import type { Definition } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { BaseBadge, BaseButton, BaseTooltip } from '@curlytail/pegboard'
import { aiOf } from '../service'

// On a widget's card on the overview: the editor opened on it with the prompt already open, to ask for a change, and a
// mark on one the AI made that's waiting to be kept.
const props = defineProps<{ library: string; definition: Definition }>()
const host = useHost()
const ai = aiOf(host)
void ai.checkOwn()

function askAboutIt() {
  ai.ask()
  void host.go({ name: 'edit', params: { library: props.library, widget: props.definition.id } })
}
</script>

<template>
  <BaseTooltip v-if="ai.waitingWidgets[library]?.includes(definition.id)" text="Made by the AI: keep or discard it above">
    <BaseBadge label="Not kept yet" icon="i-lucide-sparkles" color="primary" variant="soft" size="sm" />
  </BaseTooltip>
  <BaseTooltip v-else-if="ai.answering.value === 'yes' && host.access.can('editor', library)" text="Ask for a change to it">
    <BaseButton icon="i-lucide-sparkles" size="xs" color="neutral" variant="ghost" aria-label="Ask for a change to it" @click="askAboutIt" />
  </BaseTooltip>
</template>
