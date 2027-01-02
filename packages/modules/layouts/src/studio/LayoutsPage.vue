<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { LayoutDefinition } from '@curlytail/core'
import { admitLayout, copyFromTemplate, shadowedLayouts } from '@curlytail/core/editing'
import { keepingTemplate } from '@curlytail/core/definitions'
import {
  AppPage,
  LibraryLoadError,
  ModuleParts,
  TemplateReview,
  changedTemplate,
  missingFromTemplate,
  templateStatus,
  templateUpdates,
  useLayouts,
} from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { PATHS } from '@curlytail/sdk/api'
import {
  AddCard,
  BaseButton,
  BaseEmpty,
  BaseTooltip,
  CardGrid,
  CardGridSkeleton,
  DisabledReason,
  NameIdModal,
  plural,
  SaveProblem,
  SectionPill,
  useAction,
  useToaster,
} from '@curlytail/pegboard'
import LayoutCard from './LayoutCard.vue'
import { useLiveLayouts } from './liveLayouts'
import { moved, newLayout } from './layouts'

const host = useHost()
const route = useRoute()
const router = useRouter()
const toast = useToaster()
const library = String(route.params.library)
// The frame draws this page only once the library's app is in.
const workspace = host.workspaceFor(library)!
const client = host.client
const seed = workspace.layouts
const synced = useLayouts(client, library, { seed })
const layouts = computed({
  get: () => (synced.layouts.value ?? []) as LayoutDefinition[],
  set: (next: readonly LayoutDefinition[]) => (synced.layouts.value = [...next]),
})
const loaded = synced.loaded
// A viewer looks: what changes the layouts is off, saying who can.
const cantChange = computed(() => host.access.whyNotCall(`PUT ${PATHS.layouts}`, library))
const name = computed(() => workspace.title ?? host.libraryName(library))

const NONE_YET = "A layout places a feed's items on a page. Start with a lead and the rest, or the template's."

// A page is drawn with the first layout whose match holds, so their order is the order they're tried in.
const shadowed = computed(() => shadowedLayouts(layouts.value))
const move = (at: number, by: number) => (layouts.value = moved(layouts.value, at, by))

// The layouts readers have, where a module publishes them (releases): one changed since can go back to how it is there.
const liveOf = useLiveLayouts(host, library)
function discard(layout: LayoutDefinition) {
  const live = liveOf(layout)
  if (!live) return
  const back = keepingTemplate(layout, live)
  layouts.value = layouts.value.map((each) => (each.id === layout.id ? back : each))
  toast.add({ title: `${back.name ?? back.id} is back to how it’s live`, icon: 'i-lucide-undo-dot' })
}
const remove = (id: string) => (layouts.value = layouts.value.filter((layout) => layout.id !== id))

const fromTemplate = computed(() => (loaded.value ? missingFromTemplate(seed, layouts.value) : []))
const fromTemplateNames = computed(() => fromTemplate.value.map((layout) => layout.name ?? layout.id).join(', '))
const applyTemplate = useAction(async () => {
  const added = fromTemplate.value.length
  layouts.value = [...layouts.value, ...fromTemplate.value.map(copyFromTemplate)]
  if (!(await synced.save())) return
  toast.add({ title: `Added ${plural(added, 'layout')} from the template`, icon: 'i-lucide-layout-template' })
})

// The copies of the template's layouts this build of the app has changed: one left as it was updates in a click, an
// edited one is reviewed. Either is saved at once, with Undo.
const updates = computed(() => templateUpdates(loaded.value ? layouts.value : [], seed))
const saveFromTemplate = useAction(async (id: string, next: LayoutDefinition, said: string) => {
  const before = layouts.value
  layouts.value = before.map((layout) => (layout.id === id ? next : layout))
  if (!(await synced.save())) return
  reviewOpen.value = false
  toast.add({
    title: said,
    icon: 'i-lucide-layout-template',
    actions: [{ label: 'Undo', icon: 'i-lucide-undo-2', onClick: () => ((layouts.value = before), void synced.save()) }],
  })
})
function updateFromTemplate(layout: LayoutDefinition) {
  const now = changedTemplate(updates.value, layout, false)
  if (now) void saveFromTemplate.run(layout.id, copyFromTemplate(now), `Updated ${layout.name ?? layout.id} to the template’s`)
}
// Kept as it was opened while it closes, though what it reviewed is saved and no longer asks.
const reviewing = ref<{ layout: LayoutDefinition; now: LayoutDefinition }>()
const reviewOpen = ref(false)
function review(layout: LayoutDefinition) {
  const now = changedTemplate(updates.value, layout, true)
  if (!now) return
  reviewing.value = { layout, now }
  reviewOpen.value = true
}

// Asking for a new layout is a module's (the AI's): with none, the page has no place for it.
const canAsk = host.partsAt('layouts-ask').length > 0

const creating = ref(false)
const newName = ref('')
const newId = ref('')
const taken = computed(() => layouts.value.some((layout) => layout.id === newId.value))
// Brought in as anything from outside is, and saved before the editor loads it: Create says so until it is.
const create = useAction(async () => {
  if (!newId.value || taken.value) return
  const { layout } = admitLayout(workspace.kit, newLayout(newId.value, newName.value.trim()))
  layouts.value = [...layouts.value, layout]
  if (!(await synced.save())) return
  creating.value = false
  await router.push({ name: 'layout', params: { library, layout: layout.id } })
})
</script>

<template>
  <AppPage
    centred
    title="Layouts"
    :description="`Where ${name}'s items go on a page: a grid of slots, each filled with the items its rules take. A page is drawn with the first layout here that's for it.`"
  >
    <template #actions>
      <DisabledReason v-slot="{ off }" :reason="cantChange">
        <BaseButton label="New layout" icon="i-lucide-plus" size="sm" color="neutral" :disabled="off" @click="creating = true" />
      </DisabledReason>
    </template>

    <LibraryLoadError
      v-if="synced.error.value && !loaded"
      :library="library"
      :every-library="{ name: 'home' }"
      :missing="synced.missing.value"
      :error="synced.error.value"
    />
    <CardGridSkeleton v-else-if="!loaded" label="Loading the layouts" />
    <template v-else>
      <section v-if="canAsk" class="layouts-ask">
        <ModuleParts v-model:layouts="layouts" place="layouts-ask" :library="library" :cant-change="cantChange" />
      </section>
      <section v-if="layouts.length" class="layouts-group">
        <SectionPill label="Layouts" :count="layouts.length">
          <template v-if="fromTemplate.length" #control>
            <DisabledReason v-slot="{ off }" :reason="cantChange">
              <BaseTooltip :text="`Adds what this library hasn’t got: ${fromTemplateNames}`" :disabled="off">
                <BaseButton
                  label="Apply template"
                  icon="i-lucide-layout-template"
                  size="xs"
                  color="neutral"
                  variant="soft"
                  :loading="applyTemplate.running"
                  :disabled="off"
                  @click="applyTemplate.run"
                />
              </BaseTooltip>
            </DisabledReason>
          </template>
        </SectionPill>
        <CardGrid>
          <LayoutCard
            v-for="(layout, at) in layouts"
            :key="layout.id"
            :layout="layout"
            :to="{ name: 'layout', params: { library, layout: layout.id } }"
            :number="at + 1"
            :total="layouts.length"
            :shadowed-by="shadowed.get(layout.id)"
            :changed="!!liveOf(layout)"
            :status="templateStatus(updates.get(layout.id))"
            :cant-change="cantChange"
            @move="(by) => move(at, by)"
            @remove="remove(layout.id)"
            @discard="discard(layout)"
          >
            <template v-if="changedTemplate(updates, layout, false) || changedTemplate(updates, layout, true)" #actions>
              <DisabledReason v-if="changedTemplate(updates, layout, false)" v-slot="{ off }" :reason="cantChange">
                <BaseButton
                  label="Update"
                  icon="i-lucide-refresh-cw"
                  size="xs"
                  color="info"
                  variant="soft"
                  :disabled="off"
                  :loading="saveFromTemplate.running"
                  @click="updateFromTemplate(layout)"
                />
              </DisabledReason>
              <BaseButton v-else label="Review" icon="i-lucide-git-merge" size="xs" color="info" variant="soft" @click="review(layout)" />
            </template>
          </LayoutCard>
          <AddCard v-if="!cantChange" label="New layout" description="A lead and the rest, to start" @click="creating = true" />
        </CardGrid>
      </section>
      <BaseEmpty
        v-else
        variant="none"
        size="sm"
        icon="i-lucide-layout-panel-left"
        title="No layouts yet"
        :description="cantChange ?? NONE_YET"
        :actions="
          cantChange
            ? []
            : [
                { label: 'New layout', icon: 'i-lucide-plus', color: 'neutral' as const, onClick: () => (creating = true) },
                ...(fromTemplate.length
                  ? [
                      {
                        label: 'Apply template',
                        icon: 'i-lucide-layout-template',
                        color: 'neutral' as const,
                        variant: 'soft' as const,
                        loading: applyTemplate.running,
                        onClick: applyTemplate.run,
                      },
                    ]
                  : []),
              ]
        "
      />
    </template>

    <TemplateReview
      v-if="reviewing"
      v-model:open="reviewOpen"
      :library="reviewing.layout"
      :template="reviewing.now"
      :kit="workspace.kit"
      :cant-edit="cantChange"
      :saving="saveFromTemplate.running"
      @save="(next, said) => saveFromTemplate.run(reviewing!.layout.id, next, said)"
    />
    <NameIdModal
      v-model:open="creating"
      v-model:name="newName"
      v-model:id="newId"
      title="New layout"
      placeholder="Sport"
      description="A lead and the rest, to start: change it in the editor."
      :error="taken ? 'There’s already a layout with this id' : undefined"
      :busy="create.running"
      @create="create.run"
    />
    <SaveProblem
      v-if="loaded"
      :conflict="synced.conflict.value"
      :error="synced.saveError.value"
      :retry="synced.retry"
      what="this library's layouts"
    />
  </AppPage>
</template>

<style scoped>
.layouts-ask {
  display: flex;
  /* Room for the ask box's starters, so they never run under the cards. */
  min-height: 21rem;
  flex-direction: column;
  align-items: center;
}

.layouts-group {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
</style>
