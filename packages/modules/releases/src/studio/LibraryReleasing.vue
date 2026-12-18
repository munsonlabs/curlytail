<script setup lang="ts">
import { computed, ref } from 'vue'
import type { BuiltApp, Definition, IconSet, LayoutDefinition, TokenValues } from '@curlytail/core'
import { buildIssues } from '@curlytail/core/editing'
import { useHost } from '@curlytail/editor/host'
import type { Channel } from '@curlytail/sdk/api'
import { BaseAlert, SectionMark } from '@curlytail/pegboard'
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
void releases.draftedLayouts(props.library).then(
  (list) => (layouts.value = list),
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
// What the builds installed at the library's apps can't draw of the drafts, as they are now.
const builds = ref<BuiltApp[]>([])
void releases
  .clientFor(props.library)
  .builds(props.library)
  .then(
    (list) => (builds.value = list),
    () => undefined,
  )
const issues = computed(() => buildIssues(builds.value, props.drafts, layouts.value))
const cantDraw = computed(() => issues.value.some((issue) => issue.severity !== 'warning'))
const SHOWN = 6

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
  <BaseAlert
    v-if="issues.length"
    :color="cantDraw ? 'error' : 'warning'"
    variant="subtle"
    icon="i-lucide-smartphone"
    :title="cantDraw ? 'A build out there can’t draw these drafts' : 'A build out there draws these a little differently'"
  >
    <template #description>
      <ul class="releasing-issues">
        <li v-for="(issue, index) in issues.slice(0, SHOWN)" :key="index">
          <strong>{{ issue.build }}</strong>, {{ issue.part }}: {{ issue.message }}
        </li>
        <li v-if="issues.length > SHOWN">And {{ issues.length - SHOWN }} more.</li>
      </ul>
    </template>
  </BaseAlert>
</template>

<style scoped>
.releasing-issues {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  margin-top: 0.25rem;
}
</style>
