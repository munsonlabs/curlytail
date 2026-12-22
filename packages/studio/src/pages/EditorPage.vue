<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BaseButton, SaveProblem } from '@curlytail/pegboard'
import { AppMark, CurlytailStudio, LibraryLoadError, StudioSkeleton, definePlugin, libraryKit } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { ownerOf } from '@curlytail/sdk/api'
import { useDrafts } from '../sync/useDrafts'
import { useLibraryIcons } from '../sync/useLibraryIcons'
import { useLibraryTheme } from '../sync/useLibraryTheme'

const host = useHost()
const route = useRoute()
const router = useRouter()
const library = String(route.params.library)
// A viewer looks at a library's widgets on its overview: only an editor opens them here.
if (!host.access.can('editor', library)) void router.replace({ name: 'dashboard', params: { library } })
// The frame draws this page only once the library's app is in.
const workspace = host.workspaceFor(library)!
const client = workspace.client ?? host.client
void workspace.readLook()
const kit = computed(() => libraryKit(workspace.kit, { look: workspace.look.value }))

// A library that's part of another always has its parts, so it starts from them; any other was given what it starts
// with as it was made, and stays empty when it's emptied.
const drafts = useDrafts(client, library, { seed: workspace.owner ? workspace.widgets : [] })
const theme = useLibraryTheme(client, library)
const iconSet = useLibraryIcons(client, library)
const { widgets } = drafts
const { vars } = theme
const { icons } = iconSet
const synced = [drafts, theme, iconSet]
const loaded = computed(() => synced.every((each) => each.loaded.value))
const error = computed(() => synced.map((each) => each.error.value).find(Boolean) ?? '')
const conflict = computed(() => synced.some((each) => each.conflict.value))
const saveError = computed(() => synced.map((each) => each.saveError.value).find(Boolean) ?? '')
const retry = () => Promise.all(synced.filter((each) => each.saveError.value).map((each) => each.retry()))
const reload = () => location.reload()

const selectedId = ref(typeof route.params.widget === 'string' ? route.params.widget : undefined)
const selectedNode = typeof route.query.node === 'string' ? route.query.node : undefined
watch(selectedId, (id) => {
  if (id && route.params.widget !== id) void router.replace({ name: 'edit', params: { library, widget: id } })
})
// Opened on the library alone, it opens on its first widget.
watch(
  loaded,
  (ready) => {
    if (ready && !selectedId.value) selectedId.value = widgets.value[0]?.id
  },
  { immediate: true },
)

const libraryFiles = definePlugin({
  name: 'library-files',
  provides: { fonts: { families: () => host.fonts.familiesOf(ownerOf(library)) }, images: host.images.of(library) },
})
const plugins = [...host.pluginsFor({ ...host, library, workspace }), libraryFiles]
</script>

<template>
  <div v-if="error && !loaded" class="editor-page-error">
    <LibraryLoadError :library="library" :every-library="{ name: 'home' }" :missing="drafts.missing.value" :error="error" :retry="reload" />
  </div>
  <StudioSkeleton v-else-if="!loaded" :name="host.libraryName(library)" />
  <!-- Its skeleton still, until the plugins' parts in its bars and panels are in: none widens a bar as it comes. -->
  <Suspense v-else>
    <template #fallback><StudioSkeleton :name="host.libraryName(library)" /></template>
    <CurlytailStudio
      v-model:widgets="widgets"
      v-model:vars="vars"
      v-model:icons="icons"
      v-model:selected-id="selectedId"
      :selected-node="selectedNode"
      :kit="kit"
      :samples="workspace.samples.value"
      :context="workspace.context"
      :kept="workspace.keptParts"
      :plugins="plugins"
      @update:samples="workspace.setSamples"
    >
      <template #leading="{ compact }">
        <BaseButton
          :to="{ name: 'dashboard', params: { library } }"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          :aria-label="`${host.libraryName(library)}’s widgets`"
        >
          <AppMark class="editor-page-mark" />
        </BaseButton>
        <span v-if="!compact" class="editor-page-library">{{ host.libraryName(library) }} /</span>
      </template>
    </CurlytailStudio>
  </Suspense>
  <SaveProblem v-if="loaded" :conflict="conflict" :error="saveError" :retry="retry" what="this library" />
</template>

<style scoped>
.editor-page-error {
  display: grid;
  height: var(--editor-app-height);
  place-items: center;
  background: var(--editor-stage);
}
.editor-page-mark {
  width: 1rem;
  height: 1rem;
}
.editor-page-library {
  max-width: 10rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--editor-text-dimmed);
}
</style>
