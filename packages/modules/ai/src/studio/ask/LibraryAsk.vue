<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Definition, LayoutDefinition, TokenValues } from '@curlytail/core'
import { useLayouts } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { BaseCheckbox, BaseTooltip, EditorSegmented, PromptStarters, SiteIcon, useNotify } from '@curlytail/pegboard'
import { typedSite } from '@munsonlabs/sitereader/names'
import { layoutFrom } from '../../requests/newLayout'
import { createRunLog } from '../prompt/runLog'
import { useLayoutAsk } from '../prompt/useLayoutAsk'
import { useNewWidgets } from '../prompt/useNewWidgets'
import type { AiService } from '../service'
import AskCard from './AskCard.vue'
import AskThread from './AskThread.vue'
import { libraryForAi } from './libraryForAi'
import { WIDGET_STARTERS, appStarters, type Starter, widgetsPrompt } from './starters'

// New widgets asked for on a library's overview, described or from a website: added to its drafts with the samples they
// need, where they wait to be kept or discarded. Kept, a library built from a site gets that site's front page laid
// out too, where the studio has layouts.
const props = defineProps<{ library: string }>()
const drafts = defineModel<Definition[]>('drafts', { required: true })
const vars = defineModel<TokenValues>('vars', { required: true })
const host = useHost()
const notify = useNotify()
const ai = host.service<AiService>('ai')!
const workspace = host.workspaceFor(props.library)!
const client = workspace.client ?? host.client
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

const making = reactive(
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
const layingOut = !!host.service('layouts')
const { layouts } = useLayouts(client, props.library, { seed: workspace.layouts })
const laying = reactive(
  useLayoutAsk({
    ...forAi,
    layouts: () => (layouts.value ?? []) as LayoutDefinition[],
    setLayouts: (list) => (layouts.value = list),
    call: () => ai.call('generateLayout'),
    log,
  }),
)
let building: string | undefined
const reviewer = reactive({
  history: computed(() => making.history),
  keep() {
    if (laying.review) laying.keep()
    else making.keep()
    if (building && layingOut) void laying.run(layoutFrom(building))
    building = undefined
  },
  discard() {
    if (laying.review) laying.discard()
    else making.discard()
    building = undefined
  },
})
const running = computed(() => making.running || laying.running)
const stop = () => (laying.running ? laying.stop() : making.stop())

const MODES = [
  { value: 'describe', label: 'Describe', icon: 'i-lucide-sparkles' },
  { value: 'website', label: 'From a website', icon: 'i-lucide-globe' },
]
const mode = ref('describe')
const text = ref('')
const card = useTemplateRef<{ focus(): void }>('card')
const site = computed(() => (mode.value === 'website' ? typedSite(text.value) : undefined))
const starters = computed(() => (appStarters(workspace.app) ?? WIDGET_STARTERS).slice(0, 4))
const placeholder = computed(() =>
  mode.value === 'website'
    ? 'example.com, or any site’s address'
    : `What should ${host.libraryName(props.library)} get next? “A card for live scores”`,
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
  if (!prompt) return
  building = mode.value === 'website' ? typedSite(typed) : undefined
  text.value = ''
  void making.run(prompt, { cover: coverKit.value ? 'kit' : undefined })
}

// Sent here asking (`?ask=`, from home): asked at once, and the address forgets it, so a reload doesn't ask again.
const route = useRoute()
const asked = typeof route.query.ask === 'string' ? route.query.ask.trim() : ''
if (asked) {
  void useRouter().replace({ query: { ...route.query, ask: undefined } })
  mode.value = typedSite(asked) ? 'website' : 'describe'
  void ai.checkOwn().then(() => ask(asked))
}
</script>

<template>
  <section v-if="host.access.can('editor', library)" class="library-ask">
    <AskCard
      ref="card"
      v-model:text="text"
      :placeholder="placeholder"
      :single="mode === 'website'"
      :action="mode === 'website' ? 'Build from it' : 'Make it'"
      :running="running"
      @ask="ask"
      @stop="stop"
    >
      <template v-if="mode === 'website'" #lead><SiteIcon :url="site" /></template>
      <EditorSegmented v-model="mode" label="What to ask for" :items="MODES" />
      <BaseTooltip v-if="canCoverKit" text="Also what the feed hasn’t got: a widget for each kind any app draws">
        <BaseCheckbox v-model="coverKit" label="Every kind" />
      </BaseTooltip>
      <template v-if="making.history.length" #answer><AskThread :generated="reviewer" :library="props.library" /></template>
    </AskCard>
    <PromptStarters v-if="!making.history.length" :items="starters" :columns="4" @pick="start($event as Starter)" />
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
