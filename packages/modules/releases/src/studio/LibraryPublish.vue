<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Definition, IconSet, LayoutDefinition, TokenValues } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { type Since, changesSince, iconsChangedSince, layoutsChangedSince, themeChangedSince } from './changes'
import { draftsAre } from './live'
import PublishPopover from './PublishPopover.vue'
import type { ReleasesService } from './service'
import { usePublish } from './usePublish'

// Publish for a page that edits part of a library but not its widgets (the layout editor): the same release, what's
// changed since what's live read from the server as it opens, and what the page hasn't saved yet saved first.
const props = defineProps<{ library: string; beforePublish?: () => Promise<unknown>; compact?: boolean }>()
const host = useHost()
const releases = host.service<ReleasesService>('releases')!
const live = releases.useLive(props.library)
const preview = releases.useChannel(props.library, 'preview')
const { publishing, publish } = usePublish({
  releases,
  client: host.client,
  library: props.library,
  kit: () => host.workspaceFor(props.library)!.kit,
})

const open = ref(false)
const drafted = ref<{ widgets: Definition[]; vars: TokenValues; icons: IconSet; layouts: LayoutDefinition[] }>()
const none: Since = { added: [], changed: [], removed: [] }
const since = computed(() => (drafted.value ? changesSince(drafted.value.widgets, live.widgets) : none))
const parts = computed(() => ({
  theme: !!drafted.value && themeChangedSince(live.vars, drafted.value.vars),
  icons: !!drafted.value && iconsChangedSince(live.icons, drafted.value.icons),
  layouts: !!drafted.value && layoutsChangedSince(live.layouts, drafted.value.layouts),
}))

async function readChanges() {
  await props.beforePublish?.()
  const { client } = host
  const [widgets, vars, icons, layouts] = await Promise.all([
    client.drafts(props.library),
    client.theme(props.library),
    client.icons(props.library),
    releases.draftedLayouts(props.library),
    live.read(),
    preview.read(),
  ])
  drafted.value = { widgets, vars, icons, layouts } as typeof drafted.value
}
const publishedAs = computed(() => {
  const newest = releases.published.releases[0]?.number
  return drafted.value && preview.release && preview.release === newest && draftsAre(preview, drafted.value) ? preview.release : undefined
})
watch(open, (opened) => opened && void readChanges().catch(() => undefined))

async function publishNow(note: string) {
  await props.beforePublish?.()
  await publish(note)
}
</script>

<template>
  <PublishPopover
    v-model:open="open"
    :compact="compact"
    :since="since"
    :parts="parts"
    :published-as="publishedAs"
    :publishing="publishing"
    :cant-publish="host.access.whyNot('publisher', library)"
    @publish="publishNow"
  />
</template>
