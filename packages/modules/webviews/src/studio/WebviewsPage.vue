<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Definition } from '@curlytail/core'
import { Widget } from '@curlytail/core'
import { AppPage, libraryKit } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseEmpty, BaseIcon, Card, CardGridSkeleton, SectionPill, StatusDot, useNotify, usePageScheme } from '@curlytail/pegboard'
import type { Webview } from '../types/index'
import { coverOf, type Released, statusOf } from './webviewCover'
import type { WebviewsService } from './webviews'

const host = useHost()
const route = useRoute()
const router = useRouter()
const notify = useNotify()
const scheme = usePageScheme()
const library = String(route.params.library)
const webviews = host.service<WebviewsService>('webviews')!.list(library)
const releases = host.service('releases') as { clientFor(library: string): { releases(library: string): Promise<Released> } } | undefined

const drafts = ref<Record<string, Definition[]>>({})
const released = ref<Released>()
const look = ref({})
const read = ref(false)
void Promise.all([
  ...webviews.map(async (webview) => (drafts.value[webview.id] = (await host.client.drafts(webview.library).catch(() => [])) as Definition[])),
  releases
    ?.clientFor(library)
    .releases(library)
    .then(
      (answer) => (released.value = answer),
      () => undefined,
    ),
  host.client.theme(library).then(
    (vars) => (look.value = vars ?? {}),
    () => undefined,
  ),
]).finally(() => (read.value = true))

const started = (webview: Webview) => !!drafts.value[webview.id]?.length
const cover = (webview: Webview) => coverOf(started(webview) ? drafts.value[webview.id]! : (webview.widgets ?? []), webview.samples)
const status = (webview: Webview) => statusOf(started(webview), webview.id, released.value)

// The first time, it starts from the webview's own widgets and layouts, saved before its library opens.
const opening = ref<string>()
async function open(webview: Webview) {
  opening.value = webview.id
  try {
    if (!started(webview)) {
      if (webview.layouts?.length) await host.client.saveLayouts(webview.library, webview.layouts)
      await host.client.saveDrafts(webview.library, webview.widgets ?? [])
    }
    await router.push({ name: 'dashboard', params: { library: webview.library } })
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
      <div class="webviews">
        <Card
          v-for="webview in webviews"
          :key="webview.id"
          variant="raised"
          :aria-busy="opening === webview.id || undefined"
          :ui="{ root: 'webview-card', body: 'webview-card-stage editor-stage', footer: 'webview-card-foot' }"
        >
          <div v-if="cover(webview)" class="webview-card-widget" inert>
            <Widget
              :kit="libraryKit(webview.kit, { look })"
              :definition="cover(webview)!.definition"
              :definitions="started(webview) ? drafts[webview.id] : webview.widgets"
              :data="cover(webview)!.data"
              :context="webview.context"
              :scheme="scheme"
            />
          </div>
          <BaseIcon v-else :name="webview.icon ?? 'i-lucide-app-window'" class="webview-card-icon" />
          <template #footer>
            <div class="webview-card-names">
              <p class="webview-card-name">{{ webview.name ?? webview.id }}</p>
              <p class="webview-card-about">{{ webview.description ?? webview.library }}</p>
            </div>
            <span class="webview-card-status">
              <StatusDot :color="status(webview).live ? 'success' : 'neutral'" :halo="status(webview).live" />
              {{ status(webview).label }}
            </span>
            <BaseButton
              :label="started(webview) ? 'Open' : 'Start'"
              size="xs"
              color="neutral"
              variant="soft"
              :loading="opening === webview.id"
              :aria-label="`${started(webview) ? 'Open' : 'Start'} ${webview.name ?? webview.id}`"
              @click="open(webview)"
            />
          </template>
        </Card>
      </div>
    </section>
  </AppPage>
</template>

<style scoped>
.webviews-group {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.webviews {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

:deep(.webview-card) {
  height: 15rem;
  overflow: hidden;
}

:deep(.webview-card-stage) {
  display: flex;
  min-height: 0;
  align-items: safe center;
  justify-content: center;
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

:deep(.webview-card-foot) {
  flex-wrap: nowrap;
}

.webview-card-names {
  min-width: 0;
  flex: 1;
}

.webview-card-name {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.webview-card-about {
  overflow: hidden;
  font-size: 0.6875rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--editor-text-dimmed);
}

.webview-card-status {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.6875rem;
  color: var(--editor-text-muted);
}

@media (min-width: 40rem) {
  .webviews {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 64rem) {
  .webviews {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
