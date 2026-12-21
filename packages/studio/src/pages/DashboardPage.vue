<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Definition, LayoutDefinition, LookOrigin } from '@curlytail/core'
import { copyFromTemplate, describeChange, retiredUses, updateToKit, withComponents } from '@curlytail/core/editing'
import {
  AppPage,
  DraftCard,
  LibraryLoadError,
  ModuleParts,
  NewWidgetModal,
  TemplateReview,
  libraryKit,
  missingFromTemplate,
  readLibraryLook,
  templateStatus,
} from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { PATHS } from '@curlytail/sdk/api'
import {
  afterPageChange,
  BaseBadge,
  BaseButton,
  BaseDropdownMenu,
  BaseEmpty,
  BaseTooltip,
  CardGrid,
  DisabledReason,
  PageHero,
  plural,
  SectionMark,
  SectionPill,
  useAction,
  useNotify,
  useToaster,
} from '@curlytail/pegboard'
import LookReview from '../components/LookReview.vue'
import OverviewSkeleton from '../components/OverviewSkeleton.vue'
import { type Overview, draftGroups, overviewSeen, rememberOverview, retiredSummary, templateUpdatesLabel } from './dashboard'
import { useTemplateUpdates } from './useTemplateUpdates'

const route = useRoute()
const router = useRouter()
const toast = useToaster()
const notify = useNotify()
const host = useHost()
const library = String(route.params.library)
// The frame draws this page only once the library's app is in.
const workspace = host.workspaceFor(library)!
const client = workspace.client ?? host.client
const name = computed(() => workspace.title ?? host.libraryName(library))
const paw = host.branding.paw
void workspace.readLook()

const overview = ref<Overview>({ drafts: [], vars: {}, icons: {}, layouts: [] })
const shown = ref(false)
// The ask box, the steps and the pills are modules' parts: their code in before the skeleton goes, they're drawn with
// the page. The pills read what they say first, and come in together on their one line.
const PLACES = ['library-ask', 'library-overview', 'library-pills']
for (const place of PLACES) void host.fetchParts(place)
const loaded = computed(() => shown.value && PLACES.every(host.partsReady))
// What saves waits for the library read again: the copy remembered from last time may be older than what the editor
// has saved since, and the server would take a list built on it.
const read = ref(false)
const current = computed(() => loaded.value && read.value)
const serverError = ref('')
const missing = ref(false)
const kit = computed(() => libraryKit(workspace.kit, { look: workspace.look.value, vars: overview.value.vars, icons: overview.value.icons }))
const drafts = computed(() => overview.value.drafts)
const show = (next: Overview) => ((overview.value = next), (shown.value = true))

// Back on it, it's as it was left, so it opens where it was scrolled to; what's changed comes in after.
const seen = overviewSeen(client, library)
if (seen) show(seen)
onBeforeUnmount(() => shown.value && rememberOverview(client, library, overview.value))

async function load() {
  try {
    const [widgets, look, layouts, lookTemplate] = await Promise.all([
      client.drafts(library),
      readLibraryLook(client, library),
      client.layouts(library).catch(() => null),
      client.themeTemplate(library).catch(() => null),
    ])
    await afterPageChange()
    const fresh: Overview = {
      drafts: widgets as Definition[],
      vars: look.vars,
      icons: look.icons,
      layouts: (layouts ?? []) as LayoutDefinition[],
      ...(lookTemplate && { lookTemplate: lookTemplate as LookOrigin }),
    }
    // The same as it was left, it's left alone: drawn again, every widget would flicker.
    if (!seen || JSON.stringify(fresh) !== JSON.stringify(overview.value)) show(fresh)
    read.value = true
  } catch (error) {
    serverError.value = (error as Error).message
    missing.value = (error as { status?: number }).status === 404
  }
}
void load()

const fromTemplate = computed(() => (loaded.value ? missingFromTemplate(workspace.widgets, drafts.value) : []))
const fromTemplateNames = computed(() => fromTemplate.value.map((widget) => widget.name ?? widget.id).join(', '))
const applyTemplate = useAction(async () => {
  const added = fromTemplate.value.length
  const next = [...drafts.value, ...fromTemplate.value.map(copyFromTemplate)]
  try {
    await client.saveDrafts(library, next)
    overview.value = { ...overview.value, drafts: next }
    toast.add({ title: `Added ${added} widget${added === 1 ? '' : 's'} from the template`, icon: 'i-lucide-layout-template' })
  } catch (error) {
    notify.failed(error)
  }
})

const reviewKit = computed(() => withComponents(kit.value, drafts.value))

// Drafts still drawing blocks the kit has retired: each opens the editor on its block.
const retired = computed(() => (loaded.value ? retiredSummary(retiredUses(kit.value, drafts.value)) : undefined))
const retiredItems = computed(() =>
  (retired.value?.lines ?? []).map((line) => ({
    label: line.label,
    description: line.description,
    icon: 'i-lucide-archive',
    onSelect: () => router.push({ name: 'edit', params: { library, widget: line.id }, query: { node: line.nodeId } }),
  })),
)

// What the kit has renamed or taken out since the drafts were saved: the drafts brought up to it when asked.
const kitChanges = computed(() => (current.value ? updateToKit(kit.value, drafts.value).changes : []))
const kitChangesSaid = computed(() => kitChanges.value.map(describeChange).join('; '))
const updateDrafts = useAction(async () => {
  const { drafts: updated, changes } = updateToKit(kit.value, drafts.value)
  const next = [...updated]
  try {
    await client.saveDrafts(library, next)
    overview.value = { ...overview.value, drafts: next }
    toast.add({
      title: `Made ${changes.length} change${changes.length === 1 ? '' : 's'} to bring the drafts up to the kit`,
      description: changes.map(describeChange).join('; '),
      icon: 'i-lucide-wand-sparkles',
    })
  } catch (error) {
    notify.failed(error)
  }
})

// Saved before the editor opens on it, as the editor reads the library's drafts.
const adding = ref(false)
const addDraft = useAction(async (definition: Definition) => {
  const next = [...drafts.value, definition]
  try {
    await client.saveDrafts(library, next)
    overview.value = { ...overview.value, drafts: next }
    await router.push({ name: 'edit', params: { library, widget: definition.id } })
  } catch (error) {
    notify.failed(error)
  }
})

// A viewer looks: what changes the drafts is off, saying who can.
const cantEdit = computed(() => host.access.whyNotCall(`PUT ${PATHS.drafts}`, library))

// What the app's template, as this build has it, has changed of the widgets, layouts and look the library took from it.
const templates = useTemplateUpdates({ client, library, workspace, overview, loaded, cantEdit })
const updatesLabel = computed(() => templateUpdatesLabel(templates.count.value))

const groups = computed(() => draftGroups(drafts.value))
const widgetCount = computed(() => plural(drafts.value.length, 'widget'))
const open = (definition: Definition) => !cantEdit.value && router.push({ name: 'edit', params: { library, widget: definition.id } })
const reload = () => {
  serverError.value = ''
  return load()
}
</script>

<template>
  <AppPage>
    <template #actions>
      <DisabledReason v-slot="{ off }" :reason="cantEdit">
        <BaseButton
          label="New"
          icon="i-lucide-plus"
          size="sm"
          color="neutral"
          variant="outline"
          :disabled="off || !current"
          :loading="addDraft.running"
          @click="adding = true"
        />
      </DisabledReason>
      <DisabledReason v-slot="{ off }" :reason="cantEdit">
        <BaseButton
          label="Open the studio"
          icon="i-lucide-pencil-ruler"
          size="sm"
          color="neutral"
          :disabled="off"
          :to="{ name: 'edit', params: { library } }"
        />
      </DisabledReason>
    </template>

    <PageHero
      v-if="!serverError"
      :title="name"
      :description="workspace.owner ? `${host.libraryName(workspace.owner)}’s, released with it` : undefined"
      :glide="`library-${library}`"
      still
    >
      <template v-if="paw" #mark><component :is="paw" class="dashboard-paw" /></template>
      <template #below>
        <div class="dashboard-pills">
          <Suspense v-if="loaded">
            <div class="dashboard-pills-row">
              <BaseBadge color="neutral" variant="quiet" icon="i-lucide-shapes" :label="widgetCount" />
              <BaseDropdownMenu v-if="updatesLabel" :items="templates.menu.value" :content="{ align: 'center' }">
                <BaseButton
                  :label="updatesLabel"
                  icon="i-lucide-layout-template"
                  size="xs"
                  color="info"
                  variant="soft"
                  trailing-icon="i-lucide-chevron-down"
                />
              </BaseDropdownMenu>
              <ModuleParts place="library-pills" :library="library" :drafts="drafts" :vars="overview.vars" :icons="overview.icons" />
            </div>
          </Suspense>
        </div>
      </template>
    </PageHero>

    <LibraryLoadError
      v-if="serverError"
      :library="library"
      :every-library="{ name: 'home' }"
      :missing="missing"
      :error="serverError"
      :retry="reload"
    />
    <OverviewSkeleton v-else-if="!loaded" />
    <template v-else>
      <ModuleParts v-model:drafts="overview.drafts" v-model:vars="overview.vars" place="library-ask" :library="library" />
      <ModuleParts place="library-overview" :library="library" :drafts="drafts" :vars="overview.vars" :icons="overview.icons" />
      <div v-if="groups.length" class="dashboard-divider"><SectionMark icon="i-lucide-layout-grid" /></div>
      <section v-for="group in groups" :key="group.id" class="dashboard-group">
        <SectionPill :label="group.label" :count="group.items.length">
          <template v-if="group.id === 'widgets' && !cantEdit && (retired || kitChanges.length || fromTemplate.length)" #control>
            <BaseDropdownMenu v-if="retired" :items="retiredItems" :content="{ align: 'end' }">
              <BaseButton :label="retired.label" icon="i-lucide-triangle-alert" size="xs" color="warning" variant="soft" />
            </BaseDropdownMenu>
            <BaseTooltip v-if="kitChanges.length" :text="`What the kit has renamed or taken out: ${kitChangesSaid}`">
              <BaseButton
                label="Update to the kit"
                icon="i-lucide-wand-sparkles"
                size="xs"
                color="warning"
                variant="soft"
                :loading="updateDrafts.running"
                @click="updateDrafts.run"
              />
            </BaseTooltip>
            <BaseTooltip v-if="fromTemplate.length" :text="`Adds what this library hasn’t got: ${fromTemplateNames}`">
              <BaseButton
                label="Apply template"
                icon="i-lucide-layout-template"
                size="xs"
                color="neutral"
                variant="soft"
                :loading="applyTemplate.running"
                @click="applyTemplate.run"
              />
            </BaseTooltip>
          </template>
        </SectionPill>
        <CardGrid>
          <DraftCard
            v-for="definition in group.items"
            :key="definition.id"
            :definition="definition"
            :kit="kit"
            :samples="workspace.samples.value"
            :definitions="drafts"
            :context="workspace.context"
            :status="templateStatus(templates.widgets.value.get(definition.id))"
            @open="open(definition)"
          >
            <template #actions>
              <DisabledReason v-if="templates.changed(definition, false)" v-slot="{ off }" :reason="cantEdit">
                <BaseButton
                  label="Update"
                  icon="i-lucide-refresh-cw"
                  size="xs"
                  color="info"
                  variant="soft"
                  :disabled="off"
                  :loading="templates.saving.running"
                  @click="templates.update(definition)"
                />
              </DisabledReason>
              <BaseButton
                v-if="templates.changed(definition, true)"
                label="Review"
                icon="i-lucide-git-merge"
                size="xs"
                color="info"
                variant="soft"
                @click="templates.review(definition)"
              />
              <ModuleParts place="draft-card" :library="library" :definition="definition" :drafts="drafts" />
            </template>
            <template #empty>
              <ModuleParts place="draft-card-empty" :library="library" :definition="definition" :drafts="drafts" />
            </template>
          </DraftCard>
        </CardGrid>
      </section>
      <BaseEmpty
        v-if="!drafts.length"
        variant="none"
        size="sm"
        icon="i-lucide-layout-grid"
        title="No widgets yet"
        :description="
          cantEdit ?? (fromTemplate.length ? 'Make your own in the studio, or start with the template’s.' : 'Make your own in the studio.')
        "
        :actions="
          cantEdit
            ? []
            : [
                ...(fromTemplate.length
                  ? [
                      {
                        label: 'Apply template',
                        icon: 'i-lucide-layout-template',
                        color: 'neutral' as const,
                        loading: applyTemplate.running,
                        onClick: applyTemplate.run,
                      },
                    ]
                  : []),
                {
                  label: 'Open the studio',
                  icon: 'i-lucide-pencil-ruler',
                  color: 'neutral' as const,
                  variant: 'soft' as const,
                  to: { name: 'edit', params: { library } },
                },
              ]
        "
      />
    </template>
    <TemplateReview
      v-if="templates.reviewing.value"
      v-model:open="templates.reviewOpen.value"
      :library="templates.reviewing.value.item"
      :template="templates.reviewing.value.now"
      :kit="reviewKit"
      :samples="workspace.samples.value"
      :definitions="drafts"
      :context="workspace.context"
      :cant-edit="cantEdit"
      :saving="templates.saving.running"
      @save="templates.saveReviewed"
    />
    <LookReview
      v-model:open="templates.lookOpen.value"
      :updates="templates.look.value"
      :cant-edit="cantEdit"
      :saving="templates.saving.running"
      @save="templates.takeLook"
    />
    <NewWidgetModal v-model:open="adding" :widgets="drafts" :samples="workspace.samples.value" @create="addDraft.run" />
  </AppPage>
</template>

<style scoped>
.dashboard-paw {
  height: 3rem;
  rotate: 20deg;
}
.dashboard-pills {
  display: flex;
  width: 100%;
  min-height: 1.5rem;
  justify-content: center;
}
/* One line, scrolling sideways where it's longer than the page is wide: a second would move what's under it. */
.dashboard-pills-row {
  display: flex;
  max-width: 100%;
  align-items: center;
  gap: 0.375rem;
  overflow-x: auto;
  scrollbar-width: none;
}
.dashboard-pills-row > :deep(*) {
  flex-shrink: 0;
}
.dashboard-divider {
  display: flex;
  height: 3rem;
  align-items: center;
}
.dashboard-group {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
</style>
