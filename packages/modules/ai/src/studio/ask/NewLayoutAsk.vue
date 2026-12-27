<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { PromptStarters, SiteIcon } from '@curlytail/pegboard'
import { typedSite } from '@curlytail/sdk/addresses'
import { createRunLog } from '../prompt/runLog'
import { useLayoutAsk } from '../prompt/useLayoutAsk'
import { aiOf } from '../service'
import AskCard from './AskCard.vue'
import AskThread from './AskThread.vue'
import LeaveChoice from './LeaveChoice.vue'
import { libraryForAi } from './libraryForAi'
import { LAYOUT_STARTERS, type Starter, layoutPrompt } from './starters'

const props = defineProps<{ library: string; cantChange?: string }>()
const layouts = defineModel<LayoutDefinition[]>('layouts', { required: true })
const host = useHost()
const ai = aiOf(host)
const workspace = host.workspaceFor(props.library)!
const widgets = ref<Definition[]>([])
void host.client.drafts(props.library).then(
  (list) => (widgets.value = list as Definition[]),
  () => undefined,
)

const making = reactive(
  useLayoutAsk({
    ...libraryForAi(workspace, () => widgets.value),
    layouts: () => layouts.value,
    setLayouts: (list) => (layouts.value = list),
    call: () => ai.call('generateLayout'),
    log: createRunLog(),
  }),
)
const text = ref('')
const card = useTemplateRef<{ focus(): void }>('card')
const site = computed(() => typedSite(text.value))

function start(starter: Starter) {
  text.value = starter.prompt
  card.value?.focus()
}
function ask(typed: string) {
  const prompt = layoutPrompt(typed)
  return prompt ? making.run(prompt) : false
}
</script>

<template>
  <div class="new-layout-ask">
    <AskCard
      ref="card"
      v-model:text="text"
      :placeholder="cantChange ?? `A layout for ${host.libraryName(library)}: “The top story big, then three across”, or a site’s address`"
      :locked="!!cantChange"
      :running="making.running"
      :waiting="!!making.review"
      :send="ask"
      @stop="making.stop"
    >
      <template v-if="site" #lead><SiteIcon :url="site" /></template>
      <template v-if="making.history.length" #answer><AskThread :generated="making" /></template>
    </AskCard>
    <PromptStarters v-if="!cantChange && !making.history.length" :items="LAYOUT_STARTERS" :columns="3" @pick="start($event as Starter)" />
    <LeaveChoice :asks="[making]" />
  </div>
</template>

<style scoped>
.new-layout-ask {
  display: flex;
  width: 100%;
  max-width: 40rem;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  margin-inline: auto;
}
</style>
