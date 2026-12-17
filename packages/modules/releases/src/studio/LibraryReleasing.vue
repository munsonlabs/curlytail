<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Definition, IconSet, LayoutDefinition, TokenValues } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import type { Channel } from '@curlytail/sdk/api'
import { SectionMark } from '@curlytail/pegboard'
import ChannelSteps from './ChannelSteps.vue'
import { changedParts, draftsAre, notLiveAsDrafted } from './live'
import type { ReleasesService } from './service'
import { usePublish } from './usePublish'

// On a library's overview: its drafts on their way to readers, with the one thing to do next at each step.
const props = defineProps<{ library: string; drafts: Definition[]; vars?: TokenValues; icons?: IconSet }>()
const host = useHost()
const releases = host.service<ReleasesService>('releases')!
const live = releases.useLive(props.library)
const preview = releases.useChannel(props.library, 'preview')
void preview.read().catch(() => undefined)
const workspace = host.workspaceFor(props.library)!

// A release carries the layouts too, so a change to them alone is one to publish.
const layouts = ref<LayoutDefinition[]>()
void host.client.layouts(props.library).then(
  (list) => (layouts.value = (list ?? []) as LayoutDefinition[]),
  () => undefined,
)
const app = computed(() => ({ edited: host.appOf(props.library)?.version, made: live.release ? releases.published.channels.live?.build : undefined }))
const parts = computed(() => changedParts(live, { vars: props.vars, icons: props.icons, layouts: layouts.value, app: app.value }))
const changed = computed(() => notLiveAsDrafted(live.widgets, props.drafts))
// Published already: the drafts as they are on Preview, in the newest release.
const publishedAs = computed(() => {
  const newest = releases.published.releases[0]?.number
  const drafted = { widgets: props.drafts, vars: props.vars, icons: props.icons, layouts: layouts.value }
  return preview.release && preview.release === newest && layouts.value && draftsAre(preview, drafted) ? preview.release : undefined
})
const channel = (name: Channel) => ({
  ...releases.published.channels[name],
  url: releases.channelUrl(props.library, name),
  feed: host.feedFor(props.library, name),
})
const { publishing, publish, toChannel } = usePublish({ releases, client: host.client, library: props.library, kit: () => workspace.kit })
</script>

<template>
  <SectionMark icon="i-lucide-package" />
  <ChannelSteps
    :library="library"
    :changed="changed"
    :parts="parts"
    :published-as="publishedAs"
    :publishing="publishing"
    :preview="channel('preview')"
    :live="channel('live')"
    @publish="publish()"
    @make-live="(release) => toChannel(release, 'live')"
  />
</template>
