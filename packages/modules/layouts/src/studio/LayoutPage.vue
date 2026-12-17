<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { AppMark, EditorSkeleton, LoadError, ModuleParts, libraryKit, readLibraryLook, useLayouts } from '@curlytail/editor'
import type { LibraryLook } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseEmpty, BaseTooltip, SaveProblem } from '@curlytail/pegboard'
import LayoutEditor from '../LayoutEditor.vue'

const host = useHost()
const route = useRoute()
const library = String(route.params.library)
const id = String(route.params.layout)
// The frame draws this page only once the library's app is in.
const workspace = host.workspaceFor(library)!
const client = workspace.client ?? host.client
void workspace.readLook()
const synced = useLayouts(client, library, { seed: workspace.layouts })
const definitions = ref<Definition[]>([])
void client.drafts(library).then(
  (list) => (definitions.value = list as Definition[]),
  () => {},
)
// The library's own theme and icons, over the look it follows.
const own = ref<Partial<LibraryLook>>({})
void readLibraryLook(client, library).then((read) => (own.value = read))
const kit = computed(() => libraryKit(workspace.kit, { look: workspace.look.value, ...own.value }))

const layouts = computed(() => (synced.layouts.value ?? []) as LayoutDefinition[])
const layout = computed({
  get: () => layouts.value.find((each) => each.id === id),
  set: (next) => next && (synced.layouts.value = layouts.value.map((each) => (each.id === id ? next : each))),
})
</script>

<template>
  <div v-if="synced.error.value && !synced.loaded.value" class="layout-page-error">
    <LoadError :library="library" :missing="synced.missing.value" :error="synced.error.value" />
  </div>
  <EditorSkeleton v-else-if="!synced.loaded.value" kind="layout" :name="host.libraryName(library)" />
  <div v-else-if="!layout" class="layout-page-error">
    <BaseEmpty
      icon="i-lucide-layout-panel-left"
      :title="`No layout “${id}”`"
      :actions="[{ label: 'Every layout', color: 'neutral' as const, to: { name: 'layouts', params: { library } } }]"
    />
  </div>
  <LayoutEditor v-else v-model:layout="layout" :kit="kit" :samples="workspace.samples.value" :definitions="definitions" :context="workspace.context">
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
    <template #trailing="{ compact }">
      <ModuleParts place="layout-trailing" :library="library" :before-publish="synced.save" :compact="compact" />
    </template>
  </LayoutEditor>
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
  height: 100dvh;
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
