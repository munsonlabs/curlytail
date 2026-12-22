<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { AppMark, LibraryLoadError, ModuleParts, StudioSkeleton, libraryKit, readLibraryLook, useLayouts } from '@curlytail/editor'
import type { LibraryLook } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { PATHS } from '@curlytail/sdk/api'
import { BaseButton, BaseEmpty, BaseTooltip, SaveProblem, useToaster } from '@curlytail/pegboard'
import LayoutEditor from '../LayoutEditor.vue'
import { useLiveLayouts } from './liveLayouts'

const host = useHost()
const route = useRoute()
const library = String(route.params.library)
const id = String(route.params.layout)
// A viewer looks at a library's layouts on its Layouts page: only who can save them opens one here.
if (!host.access.canCall(`PUT ${PATHS.layouts}`, library)) void useRouter().replace({ name: 'layouts', params: { library } })
// The frame draws this page only once the library's app is in.
const workspace = host.workspaceFor(library)!
const client = workspace.client ?? host.client
void workspace.readLook()
const synced = useLayouts(client, library, { seed: workspace.layouts })
const definitions = ref<Definition[]>([])
// The library's own theme and icons, over the look it follows.
const own = ref<Partial<LibraryLook>>({})
// Drawn once its widgets and look are in too, so no cell grows or restyles as they arrive.
const read = ref(false)
void Promise.allSettled([
  client.drafts(library).then((list) => (definitions.value = list as Definition[])),
  readLibraryLook(client, library).then((look) => (own.value = look)),
]).then(() => (read.value = true))
const ready = computed(() => synced.loaded.value && read.value)
const kit = computed(() => libraryKit(workspace.kit, { look: workspace.look.value, ...own.value }))

const layouts = computed(() => (synced.layouts.value ?? []) as LayoutDefinition[])
const layout = computed({
  get: () => layouts.value.find((each) => each.id === id),
  set: (next) => next && (synced.layouts.value = layouts.value.map((each) => (each.id === id ? next : each))),
})

// Back to how readers have it, where a module publishes layouts: an edit like any other, so undo brings the changes back.
const toast = useToaster()
const liveOf = useLiveLayouts(host, library)
const live = computed(() => liveOf(layout.value))
function discard(apply: (next: LayoutDefinition) => void) {
  const back = live.value!
  apply(back)
  toast.add({ title: `${back.name ?? back.id} is back to how it’s live`, description: 'Undo brings your changes back.', icon: 'i-lucide-undo-dot' })
}
// Short of room, it's in the toolbar's ⋯.
const discardMenu = (apply: (next: LayoutDefinition) => void) =>
  live.value ? [{ label: 'Discard changes', icon: 'i-lucide-undo-dot', onSelect: () => discard(apply) }] : []
</script>

<template>
  <div v-if="synced.error.value && !synced.loaded.value" class="layout-page-error">
    <LibraryLoadError :library="library" :every-library="{ name: 'home' }" :missing="synced.missing.value" :error="synced.error.value" />
  </div>
  <StudioSkeleton v-else-if="!ready" kind="layout" :name="host.libraryName(library)" />
  <div v-else-if="!layout" class="layout-page-error">
    <BaseEmpty
      icon="i-lucide-layout-panel-left"
      :title="`No layout “${id}”`"
      :actions="[{ label: 'Every layout', color: 'neutral' as const, to: { name: 'layouts', params: { library } } }]"
    />
  </div>
  <!-- Its skeleton still, until the modules' parts in its bars are in, and have read what they draw: none widens a bar. -->
  <Suspense v-else>
    <template #fallback><StudioSkeleton kind="layout" :name="host.libraryName(library)" /></template>
    <LayoutEditor
      v-model:layout="layout"
      :kit="kit"
      :samples="workspace.samples.value"
      :definitions="definitions"
      :context="workspace.context"
      :menu="discardMenu"
    >
      <template #leading="{ compact }">
        <BaseTooltip text="Every layout">
          <BaseButton :to="{ name: 'layouts', params: { library } }" color="neutral" variant="ghost" size="sm" square aria-label="Every layout">
            <AppMark class="layout-page-mark" />
          </BaseButton>
        </BaseTooltip>
        <template v-if="!compact">
          <span class="layout-page-library">{{ host.libraryName(library) }}</span>
          <span class="layout-page-slash">/</span>
        </template>
      </template>
      <template #top="{ apply, compact }">
        <ModuleParts
          place="layout-top"
          :library="library"
          :layout="layout"
          :layouts="layouts"
          :widgets="definitions"
          :apply="apply"
          :compact="compact"
        />
      </template>
      <template #trailing="{ apply, compact }">
        <BaseTooltip v-if="live && !compact" text="Discard its changes: back to how it’s live">
          <BaseButton icon="i-lucide-undo-dot" color="neutral" variant="ghost" aria-label="Discard changes" @click="discard(apply)" />
        </BaseTooltip>
        <ModuleParts place="layout-trailing" :library="library" :before-publish="synced.save" :compact="compact" />
      </template>
    </LayoutEditor>
  </Suspense>
  <SaveProblem
    v-if="synced.loaded.value"
    :conflict="synced.conflict.value"
    :error="synced.saveError.value"
    :retry="synced.retry"
    what="this layout"
  />
</template>

<style scoped>
.layout-page-error {
  display: grid;
  height: var(--editor-app-height);
  place-items: center;
  background: var(--editor-stage);
}

.layout-page-mark {
  width: 1rem;
  height: 1rem;
}

.layout-page-library {
  max-width: 10rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--editor-text-muted);
  font-size: 0.875rem;
}

.layout-page-slash {
  color: var(--editor-text-dimmed);
  font-size: 0.875rem;
}
</style>
