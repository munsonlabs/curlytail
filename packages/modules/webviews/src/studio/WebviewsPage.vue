<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Definition } from '@curlytail/core'
import { Widget } from '@curlytail/core'
import { copyFromTemplate } from '@curlytail/core/editing'
import { AppPage, libraryKit } from '@curlytail/editor'
import { type ReleasesRead, useHost } from '@curlytail/editor/host'
import { PATHS } from '@curlytail/sdk/api'
import {
  BaseButton,
  BaseEmpty,
  BaseIcon,
  CardGrid,
  CardGridSkeleton,
  DisabledReason,
  PreviewCard,
  SectionPill,
  StatusDot,
  useNotify,
  usePageScheme,
} from '@curlytail/pegboard'
import type { Webview } from '../types/index'
import { coverOf, statusOf } from './webviewCover'
import { webviewsOf } from './webviews'

const host = useHost()
const route = useRoute()
const router = useRouter()
const notify = useNotify()
const scheme = usePageScheme()
const library = String(route.params.library)
const webviews = webviewsOf(host).list(library)
const releases = host.service('releases')

// Each webview's drafts, or `null` when they couldn't be read: never taken for none, as Start would save over them.
const drafts = ref<Record<string, Definition[] | null>>({})
const released = ref<ReleasesRead>()
const look = ref({})
const read = ref(false)
async function readDrafts(webview: Webview) {
  drafts.value[webview.id] = (await host.client.drafts(webview.library).catch(() => null)) as Definition[] | null
}
void Promise.all([
  ...webviews.map(readDrafts),
  releases?.releases(library).then(
    (answer) => (released.value = answer),
    () => undefined,
  ),
  host.client.theme(library).then(
    (vars) => (look.value = vars ?? {}),
    () => undefined,
  ),
]).finally(() => (read.value = true))

const unread = (webview: Webview) => drafts.value[webview.id] === null
const started = (webview: Webview) => !!drafts.value[webview.id]?.length
const cover = (webview: Webview) =>
  unread(webview) ? undefined : coverOf(started(webview) ? drafts.value[webview.id]! : (webview.widgets ?? []), webview.samples)
const status = (webview: Webview) =>
  unread(webview) ? { label: 'Couldn’t read its drafts', live: false } : statusOf(started(webview), webview.id, released.value)
const action = (webview: Webview) => (unread(webview) ? 'Try again' : started(webview) ? 'Open' : 'Start')
const actionLabel = (webview: Webview) =>
  unread(webview) ? `Read ${webview.name ?? webview.id} again` : `${action(webview)} ${webview.name ?? webview.id}`
// Starting one saves its first drafts: off for a viewer, saying who can. Opening one that's started is anyone's.
const cantStart = (webview: Webview) =>
  started(webview) || unread(webview) ? undefined : host.access.whyNotCall(`PUT ${PATHS.drafts}`, webview.library)

// The first time, it starts from the webview's own widgets and layouts, copied as a library copies its app's, so a
// later build's changes to them are offered as template updates.
const opening = ref<string>()
async function open(webview: Webview) {
  if (cantStart(webview)) return
  opening.value = webview.id
  try {
    if (unread(webview)) return await readDrafts(webview)
    if (!started(webview)) {
      if (webview.layouts?.length) await host.client.saveLayouts(webview.library, webview.layouts.map(copyFromTemplate))
      await host.client.saveDrafts(webview.library, (webview.widgets ?? []).map(copyFromTemplate))
    }
    await router.push({ name: 'overview', params: { library: webview.library } })
  } catch (error) {
    notify.failed(error)
  } finally {
    opening.value = undefined
  }
}
</script>

<template>
  <AppPage
    title="Webviews"
    :description="`Pages the app opens whole, ${host.libraryName(library)}’s own, in its look. Their core is the app’s code; the parts over it are widgets you change here, released with the library.`"
  >
    <CardGridSkeleton v-if="!read" :cards="Math.max(1, webviews.length)" label="Loading the webviews" />
    <BaseEmpty
      v-else-if="!webviews.length"
      variant="none"
      size="sm"
      icon="i-lucide-app-window"
      title="No webviews"
      description="This app opens no pages whole."
    />
    <section v-else class="webviews-group">
      <SectionPill label="Webviews" :count="webviews.length" />
      <CardGrid>
        <PreviewCard
          v-for="webview in webviews"
          :key="webview.id"
          :title="webview.name ?? webview.id"
          :description="webview.description ?? webview.library"
          :aria-busy="opening === webview.id || undefined"
          class="webview-card"
          @open="open(webview)"
        >
          <template #stage>
            <div class="webview-card-stage">
              <div v-if="cover(webview)" class="webview-card-widget" inert>
                <Widget
                  :kit="libraryKit(webview.kit, { ownerLook: look })"
                  :definition="cover(webview)!.definition"
                  :definitions="started(webview) ? drafts[webview.id]! : webview.widgets"
                  :data="cover(webview)!.data"
                  :context="webview.context"
                  :scheme="scheme"
                />
              </div>
              <BaseIcon v-else :name="webview.icon ?? 'i-lucide-app-window'" class="webview-card-icon" />
            </div>
          </template>
          <template #status>
            <StatusDot :color="status(webview).live ? 'success' : 'neutral'" :halo="status(webview).live">{{ status(webview).label }}</StatusDot>
          </template>
          <template #actions>
            <DisabledReason v-slot="{ off }" :reason="cantStart(webview)">
              <BaseButton
                :label="action(webview)"
                size="xs"
                color="neutral"
                variant="soft"
                :loading="opening === webview.id"
                :disabled="off"
                :aria-label="actionLabel(webview)"
                @click="open(webview)"
              />
            </DisabledReason>
          </template>
        </PreviewCard>
      </CardGrid>
    </section>
  </AppPage>
</template>

<style scoped>
.webviews-group {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.webview-card-stage {
  display: flex;
  height: 100%;
  align-items: safe center;
  justify-content: center;
  padding: 1.25rem;
  overflow: hidden;
}

.webview-card-widget {
  width: 22rem;
  zoom: 0.6;
  pointer-events: none;
}

.webview-card-icon {
  width: 2rem;
  height: 2rem;
  color: var(--editor-text-dimmed);
}
</style>
