<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { LayoutDefinition } from '@curlytail/core'
import { admitLayout, shadowedLayouts } from '@curlytail/core/editing'
import { AppPage, LoadError, ModuleParts, missingFromTemplate, useLayouts, withTemplate } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import {
  AddCard,
  BaseButton,
  BaseEmpty,
  BaseTooltip,
  CardGridSkeleton,
  NameIdModal,
  SaveProblem,
  SectionPill,
  useAction,
  useToaster,
} from '@curlytail/pegboard'
import LayoutCard from './LayoutCard.vue'
import { moved, newLayout } from './layouts'

const host = useHost()
const route = useRoute()
const router = useRouter()
const toast = useToaster()
const library = String(route.params.library)
// The frame draws this page only once the library's app is in.
const workspace = host.workspaceFor(library)!
const client = workspace.client ?? host.client
const seed = workspace.layouts as LayoutDefinition[]
const synced = useLayouts(client, library, { seed })
const layouts = computed({
  get: () => (synced.layouts.value ?? []) as LayoutDefinition[],
  set: (next: readonly LayoutDefinition[]) => (synced.layouts.value = [...next]),
})
const loaded = synced.loaded
const name = computed(() => workspace.title ?? host.libraryName(library))

// A page is drawn with the first layout whose match holds, so their order is the order they're tried in.
const shadowed = computed(() => shadowedLayouts(layouts.value))
const move = (at: number, by: number) => (layouts.value = moved(layouts.value, at, by))

// The layouts readers have, where a module publishes them (releases): one changed since can go back to how it is there.
interface Releases {
  liveLayouts(library: string): Promise<LayoutDefinition[]>
  discardable(layout: LayoutDefinition, live: readonly LayoutDefinition[]): { live?: LayoutDefinition }
}
const releases = host.service('releases') as Releases | undefined
const live = ref<LayoutDefinition[]>([])
void releases?.liveLayouts(library).then(
  (list) => (live.value = list),
  () => undefined,
)
const liveOf = (layout: LayoutDefinition) => releases?.discardable(layout, live.value).live
function discard(layout: LayoutDefinition) {
  const back = liveOf(layout)
  if (!back) return
  layouts.value = layouts.value.map((each) => (each.id === layout.id ? back : each))
  toast.add({ title: `${back.name ?? back.id} is back to how it’s live`, icon: 'i-lucide-undo-dot' })
}
const remove = (id: string) => (layouts.value = layouts.value.filter((layout) => layout.id !== id))

const fromTemplate = computed(() => (loaded.value ? missingFromTemplate(seed, layouts.value) : []))
const fromTemplateNames = computed(() => fromTemplate.value.map((layout) => layout.name ?? layout.id).join(', '))
const applyTemplate = useAction(async () => {
  const added = fromTemplate.value.length
  layouts.value = withTemplate(seed, layouts.value)
  await synced.save()
  toast.add({ title: `Added ${added} layout${added === 1 ? '' : 's'} from the template`, icon: 'i-lucide-layout-template' })
})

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
  await synced.save()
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
      <BaseButton label="New layout" icon="i-lucide-plus" size="sm" color="neutral" @click="creating = true" />
    </template>

    <LoadError v-if="synced.error.value && !loaded" :library="library" :missing="synced.missing.value" :error="synced.error.value" />
    <CardGridSkeleton v-else-if="!loaded" label="Loading the layouts" />
    <template v-else>
      <section v-if="canAsk" class="layouts-ask">
        <ModuleParts v-model:layouts="layouts" place="layouts-ask" :library="library" />
      </section>
      <section v-if="layouts.length" class="layouts-group">
        <SectionPill label="Layouts" :count="layouts.length">
          <template v-if="fromTemplate.length" #control>
            <BaseTooltip :text="`Adds what this library hasn’t got: ${fromTemplateNames}`">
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
        <div class="layouts-cards">
          <LayoutCard
            v-for="(layout, at) in layouts"
            :key="layout.id"
            :layout="layout"
            :to="{ name: 'layout', params: { library, layout: layout.id } }"
            :number="at + 1"
            :total="layouts.length"
            :shadowed-by="shadowed.get(layout.id)"
            :changed="!!liveOf(layout)"
            @move="(by) => move(at, by)"
            @remove="remove(layout.id)"
            @discard="discard(layout)"
          />
          <AddCard label="New layout" description="A lead and the rest, to start" @click="creating = true" />
        </div>
      </section>
      <BaseEmpty
        v-else
        variant="none"
        size="sm"
        icon="i-lucide-layout-panel-left"
        title="No layouts yet"
        description="A layout places a feed's items on a page. Start with a lead and the rest, or the template's."
        :actions="[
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
        ]"
      />
    </template>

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

.layouts-cards {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

@media (min-width: 40rem) {
  .layouts-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 64rem) {
  .layouts-cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
