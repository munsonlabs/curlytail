<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Definition, LayoutDefinition, TokenValues } from '@curlytail/core'
import { useLayouts } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { BaseCheckbox, BaseTooltip, EditorSegmented, PromptStarters, SiteIcon, useNotify } from '@curlytail/pegboard'
import { typedSite } from '@curlytail/sdk/addresses'
import { layoutFrom } from '../../requests/newLayout'
import { type RunEntry, createRunLog } from '../prompt/runLog'
import { useLayoutAsk } from '../prompt/useLayoutAsk'
import { useNewWidgets } from '../prompt/useNewWidgets'
import { aiOf } from '../service'
import AskCard from './AskCard.vue'
import AskThread from './AskThread.vue'
import LeaveChoice from './LeaveChoice.vue'
import { libraryForAi } from './libraryForAi'
import { type Starter, askPlaceholder, newWidgetStarters, widgetsPrompt } from './starters'
import { libraryAi } from '../libraryAi'

const props = defineProps<{ library: string }>()
const drafts = defineModel<Definition[]>('drafts', { required: true })
const vars = defineModel<TokenValues>('vars', { required: true })
const host = useHost()
const notify = useNotify()
const ai = aiOf(host)
const workspace = host.workspaceFor(props.library)!
const client = host.client
const forAi = libraryForAi(workspace, () => drafts.value)
const log = createRunLog()
const failed = (error: unknown) => notify.failed(error)

function saveWidgets(list: Definition[]) {
  drafts.value = list
  client.saveDrafts(props.library, list).catch(failed)
}
function saveVars(next: TokenValues) {
  vars.value = next
  client.saveTheme(props.library, next).catch(failed)
}

const newWidgets = reactive(
  useNewWidgets({
    ...forAi,
    widgets: drafts,
    setWidgets: saveWidgets,
    look: { vars: () => vars.value, setVars: saveVars },
    reference: () => drafts.value[0],
    call: () => ai.call('generateWidgets'),
    log,
    guide: () => ai.guide,
  }),
)

// The site a library's being built from, while its widgets wait: kept, its front page is laid out with them.
const hasLayouts = !!host.service('layouts')
const { layouts } = useLayouts(client, props.library, { seed: workspace.layouts })
const layoutAsk = reactive(
  useLayoutAsk({
    ...forAi,
    layouts: () => (layouts.value ?? []) as LayoutDefinition[],
    setLayouts: (list) => (layouts.value = list),
    call: () => ai.call('generateLayout'),
    log,
  }),
)
let builtFromSite: string | undefined
// What's waiting is kept, discarded or asked for again by the asker that made it.
const askerOf = (entry: RunEntry) => (entry.mode === 'layout' ? layoutAsk : newWidgets)
const reviewer = reactive({
  history: computed(() => newWidgets.history),
  async keep(entry: RunEntry) {
    await askerOf(entry).keep()
    if (builtFromSite && hasLayouts) void layoutAsk.run(layoutFrom(builtFromSite))
    builtFromSite = undefined
  },
  discard(entry: RunEntry) {
    askerOf(entry).discard()
    builtFromSite = undefined
  },
  tryAnother: (entry: RunEntry) => askerOf(entry).tryAnother?.(entry),
})
const running = computed(() => newWidgets.running || layoutAsk.running)
// Marked on their cards while they wait.
watch(
  () => newWidgets.review?.widgets,
  (ids) => (ai.waitingWidgets[props.library] = ids ?? []),
)
// A card stands in for them at the end of the overview's while they're made.
watch(
  () => newWidgets.running,
  (making) => (making ? ai.makingWidgetsIn.add(props.library) : ai.makingWidgetsIn.delete(props.library)),
)
onBeforeUnmount(() => {
  delete ai.waitingWidgets[props.library]
  ai.makingWidgetsIn.delete(props.library)
})
const stop = () => (layoutAsk.running ? layoutAsk.stop() : newWidgets.stop())

const MODES = [
  { value: 'describe', label: 'Describe', icon: 'i-lucide-sparkles' },
  { value: 'website', label: 'From a website', icon: 'i-lucide-globe' },
]
const mode = ref('describe')
const text = ref('')
const card = useTemplateRef<{ focus(): void }>('card')
const site = computed(() => (mode.value === 'website' ? typedSite(text.value) : undefined))
const starters = computed(() => newWidgetStarters(libraryAi(host, props.library)).slice(0, 4))
const placeholder = computed(() =>
  mode.value === 'website' ? 'example.com, or any site’s address' : askPlaceholder(host.libraryName(props.library), starters.value),
)
// Samples from a feed show what a site sends today; the kit's own, what any app draws: offered where they differ.
const canCoverKit = computed(() => forAi.samplesUrls().length > 0 && workspace.kitSamples.length > 0)
const coverKit = ref(false)

function start(starter: Starter) {
  mode.value = 'describe'
  text.value = starter.prompt
  card.value?.focus()
}

function ask(typed: string) {
  const prompt = mode.value === 'website' ? (typedSite(typed) ? widgetsPrompt(typed) : undefined) : typed.trim()
  if (!prompt) return false
  builtFromSite = mode.value === 'website' ? typedSite(typed) : undefined
  return newWidgets.run(prompt, { cover: coverKit.value ? 'kit' : undefined })
}

// Sent here asking (`?ask=`, from home): asked at once, and the address forgets it, so a reload doesn't ask again.
const route = useRoute()
const asked = typeof route.query.ask === 'string' ? route.query.ask.trim() : ''
if (asked) {
  void useRouter().replace({ query: { ...route.query, ask: undefined } })
  mode.value = typedSite(asked) ? 'website' : 'describe'
  void ai.checkOwn().then(async () => {
    if (!(await ask(asked))) text.value = asked
  })
}
</script>

<template>
  <section v-if="host.access.can('editor', library)" class="library-ask">
    <AskCard
      ref="card"
      v-model:text="text"
      :placeholder="placeholder"
      :single="mode === 'website'"
      :running="running"
      :waiting="!!newWidgets.review || !!layoutAsk.review"
      :send="ask"
      @stop="stop"
    >
      <template v-if="mode === 'website'" #lead><SiteIcon :url="site" /></template>
      <EditorSegmented v-model="mode" label="What to ask for" :items="MODES" />
      <BaseTooltip v-if="canCoverKit" text="Also what the feed hasn’t got: a widget for each kind any app draws">
        <BaseCheckbox v-model="coverKit" label="Every kind" />
      </BaseTooltip>
      <template v-if="newWidgets.history.length" #answer><AskThread :generated="reviewer" :library="props.library" /></template>
    </AskCard>
    <PromptStarters v-if="!newWidgets.history.length && starters.length" :items="starters" :columns="4" @pick="start($event as Starter)" />
    <LeaveChoice :asks="[newWidgets, layoutAsk]" />
  </section>
</template>

<style scoped>
.library-ask {
  display: flex;
  width: 100%;
  max-width: 40rem;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  margin-inline: auto;
}
</style>
