<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { type Definition, type IconSet, type TokenValues, Widget } from '@curlytail/core'
import { AppPage, LoadError, ThemeTokens, libraryKit, useLibraryTheme } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import {
  BaseAlert,
  BaseButton,
  BaseTooltip,
  type ChangeOptions,
  Card,
  EditorSegmented,
  SaveProblem,
  afterPageChange,
  undoControls,
  useHistory,
  useNarrowScreen,
  usePageScheme,
  useShortcuts,
} from '@curlytail/pegboard'
import { PATHS, ownerOf } from '@curlytail/sdk/api'
import LibraryFonts from '../components/LibraryFonts.vue'
import { changedTokens, previewWidgets } from './theme'

const library = String(useRoute().params.library)
const host = useHost()
const cantEdit = computed(() => host.access.whyNotCall(`PUT ${PATHS.theme}`, library))
const scheme = usePageScheme()
// The frame draws this page only once the library's app is in.
const workspace = host.workspaceFor(library)!
const client = workspace.client ?? host.client
const families = computed(() => host.fonts.familiesOf(ownerOf(library)))
void workspace.readLook()

const theme = useLibraryTheme(client, library)
const { vars, conflict, saveError, missing } = theme
const opened = ref<TokenValues>({})
const icons = ref<IconSet>({})
const drafts = ref<Definition[]>([])
const loaded = ref(false)
const readError = ref('')
const serverError = computed(() => theme.error.value || readError.value)
const themeRead = new Promise<void>((resolve) => watch(theme.loaded, (done) => done && resolve(), { immediate: true }))
void Promise.all([themeRead, client.icons(library).catch(() => ({})), client.drafts(library)])
  .then(async ([, set, widgets]) => {
    await afterPageChange()
    opened.value = vars.value
    icons.value = set as IconSet
    drafts.value = widgets as Definition[]
    loaded.value = true
  })
  .catch((error: Error) => (readError.value = error.message))

const base = computed(() => libraryKit(workspace.kit, { look: workspace.look.value }))
const themedKit = computed(() => libraryKit(workspace.kit, { look: workspace.look.value, vars: vars.value, icons: icons.value }))
const shown = computed(() => previewWidgets(drafts.value, workspace.samples.value))
const changed = computed(() => changedTokens(opened.value, vars.value))

// A drag is many changes and one step: its first look is kept until the change that ends it.
const history = useHistory()
let stepFrom: TokenValues | undefined
function change(next: TokenValues, { record = true }: ChangeOptions = {}) {
  if (cantEdit.value) return
  const before = stepFrom ?? vars.value
  vars.value = next
  if (!record) return void (stepFrom = before)
  stepFrom = undefined
  history.record('Change the theme', { undo: () => (vars.value = before), redo: () => (vars.value = next) })
}
const { shortcuts, buttons } = undoControls(history)
useShortcuts(shortcuts)
const useFont = (font: TokenValues) => change({ ...vars.value, ...font })

// Too narrow for the tokens beside the widgets, one is shown at a time.
const stacked = useNarrowScreen(1024)
const showing = ref<'tokens' | 'widgets'>('tokens')
const views = computed(() => [
  { value: 'tokens', label: 'Tokens', icon: 'i-lucide-palette', dot: changed.value > 0 },
  { value: 'widgets', label: `Widgets (${shown.value.length})`, icon: 'i-lucide-layout-grid' },
])
const shows = (view: 'tokens' | 'widgets') => !stacked.value || showing.value === view
</script>

<template>
  <AppPage
    title="Theme"
    :description="`The look of every widget in ${host.libraryName(library)}, over the kit’s theme and published with them. A widget’s own theme, in the studio, goes over this.`"
  >
    <template #actions>
      <BaseTooltip v-for="button in buttons" :key="button.label" :text="button.label" :kbds="button.kbds">
        <BaseButton
          :icon="button.icon"
          size="sm"
          color="neutral"
          variant="ghost"
          :aria-label="button.label"
          :disabled="button.disabled"
          @click="button.onClick"
        />
      </BaseTooltip>
      <BaseButton
        v-if="changed"
        :label="`Discard changes (${changed})`"
        icon="i-lucide-x"
        size="sm"
        color="neutral"
        variant="soft"
        @click="change(opened)"
      />
      <BaseButton
        v-if="Object.keys(vars).length"
        label="Back to the kit’s"
        icon="i-lucide-rotate-ccw"
        size="sm"
        color="neutral"
        variant="ghost"
        @click="change({})"
      />
    </template>

    <BaseAlert v-if="cantEdit" color="neutral" variant="subtle" icon="i-lucide-lock" title="Yours to look at" :description="cantEdit" />
    <LoadError v-if="serverError" :library="library" :missing="missing" :error="serverError" />
    <div v-else-if="loaded" class="theme-page">
      <EditorSegmented v-if="stacked" v-model="showing" :items="views" label="Show" size="md" fill />
      <Card v-show="shows('tokens')" variant="outline" :ui="{ root: 'theme-page-tokens' }">
        <fieldset class="theme-page-fields" :disabled="!!cantEdit">
          <LibraryFonts :library="ownerOf(library)" :vars="{ ...base.themes[0]?.values, ...vars }" @use="useFont" />
          <ThemeTokens
            :kit="workspace.kit"
            :model-value="vars"
            :fonts="families"
            :scope="`every widget in ${host.libraryName(library)}`"
            @update:model-value="change"
          />
        </fieldset>
      </Card>
      <section v-show="shows('widgets')" class="theme-page-preview">
        <p v-if="!shown.length" class="theme-page-empty">No widget here has a sample to draw it on yet.</p>
        <figure v-for="item in shown" :key="item.definition.id" class="theme-page-widget editor-stage">
          <figcaption class="theme-page-widget-name">{{ item.definition.name ?? item.definition.id }}</figcaption>
          <div class="theme-page-widget-body" inert>
            <Widget
              :kit="themedKit"
              :definition="item.definition"
              :definitions="drafts"
              :data="item.sample"
              :context="workspace.context"
              :scheme="scheme"
            />
          </div>
        </figure>
      </section>
    </div>
    <SaveProblem v-if="loaded" :conflict="conflict" :error="saveError" :retry="theme.retry" what="this library" />
  </AppPage>
</template>

<style scoped>
.theme-page-fields {
  display: contents;
}
.theme-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
  align-items: start;
}
.theme-page :deep(.theme-page-tokens) {
  --card-padding: 0.75rem;
  --card-radius: 0.625rem;
}
.theme-page-preview {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1rem;
}
.theme-page-widget {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
  border: 1px solid var(--editor-border);
  border-radius: 0.625rem;
}
.theme-page-widget-name {
  font-size: 0.75rem;
  color: var(--editor-text-muted);
}
.theme-page-widget-body {
  max-width: 24rem;
}
.theme-page-empty {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
@media (min-width: 64rem) {
  .theme-page {
    grid-template-columns: 22rem minmax(0, 1fr);
  }
  .theme-page :deep(.theme-page-tokens) {
    position: sticky;
    top: 5rem;
    max-height: calc(100vh - 6rem);
    overflow-y: auto;
  }
}
</style>
