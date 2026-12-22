<script setup lang="ts">
import { computed, ref } from 'vue'
import { AppMark, AppPage, ModuleParts } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import {
  AddCard,
  BaseAlert,
  BaseButton,
  BaseEmpty,
  CardGrid,
  CardGridSkeleton,
  DisabledReason,
  EditorSegmented,
  PageHero,
  SectionPill,
  afterPageChange,
} from '@curlytail/pegboard'
import { type LibrarySummary, PATHS } from '@curlytail/sdk/api'
import AskSkeleton from '../components/AskSkeleton.vue'
import LibraryCard from '../components/LibraryCard.vue'
import NewLibraryModal from '../components/NewLibraryModal.vue'
import { useEmbedding } from '../frame/embedding'
import { coverOf } from './cover'
import { welcomeFor } from './welcome'

const host = useHost()
const { heroMarks } = useEmbedding()
const { libraries } = host
const welcome = computed(() => welcomeFor(host.branding.welcome.value, new Date().getHours()))

const summaries = ref<Record<string, LibrarySummary>>({})
const listed = ref(false)

// The ask box's room is kept from the first paint while its code comes in, so the libraries under it never move. It's
// there for whoever can change a listed library, as what's asked for is saved to its drafts; the frame draws home only
// once they're listed, so whether it's there is known from the first paint, an empty studio keeping no room.
const askOffered = host.partsAt('home-ask').length > 0
void host.fetchParts('home-ask')
const canAsk = computed(() => askOffered && libraries.value.some((library) => host.access.can('editor', library.id)))
const askLoading = computed(() => canAsk.value && !host.partsReady('home-ask'))

const serverError = ref('')
const covers = computed(() =>
  Object.fromEntries(Object.values(summaries.value).map((summary) => [summary.id, coverOf(summary, host.appOf(summary.id)?.samples)])),
)

async function readSummaries() {
  try {
    const read = await host.client.librarySummaries()
    libraries.value = read.map(({ id, name, createdAt, widgets, role }) => ({ id, name, createdAt, widgets, ...(role && { role }) }))
    listed.value = true
    // Drawn once the page has come in: widgets drawn as it changes would make it stutter.
    await afterPageChange()
    summaries.value = Object.fromEntries(read.map((summary) => [summary.id, summary]))
  } catch (error) {
    serverError.value = (error as Error).message
  } finally {
    listed.value = true
  }
}
void readSummaries()

const order = ref('recent')
const ORDERS = [
  { value: 'recent', label: 'Recent' },
  { value: 'name', label: 'Name' },
]
const shown = computed(() =>
  order.value === 'name'
    ? libraries.value.toSorted((a, b) => a.name.localeCompare(b.name))
    : libraries.value.toSorted((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))),
)
const creating = ref(false)
const cantCreate = computed(() => host.access.whyNotCall(`POST ${PATHS.libraries}`))
</script>

<template>
  <AppPage>
    <template #actions>
      <DisabledReason v-slot="{ off }" :reason="cantCreate">
        <BaseButton label="New library" icon="i-lucide-plus" size="sm" color="neutral" :disabled="off" @click="creating = true" />
      </DisabledReason>
    </template>
    <BaseAlert
      v-if="serverError"
      color="error"
      variant="subtle"
      icon="i-lucide-server-off"
      title="No server"
      :description="`${serverError}. Is the studio’s server running?`"
    />
    <PageHero :title="welcome.heading" :description="welcome.line" :ui="{ mark: 'home-mark', below: 'home-asking' }" class="home-hero">
      <template v-if="!heroMarks || heroMarks.mark" #mark><AppMark :mark="heroMarks?.mark" /></template>
      <template #below>
        <AskSkeleton v-if="askLoading" :starters="3" aria-busy="true" aria-label="Loading the ask box" />
        <ModuleParts v-else place="home-ask" />
      </template>
    </PageHero>
    <section class="home-libraries">
      <SectionPill label="Libraries" :count="listed ? libraries.length : undefined">
        <template #control><EditorSegmented v-model="order" label="Order" size="md" :items="ORDERS" /></template>
      </SectionPill>
      <CardGridSkeleton v-if="!listed && !libraries.length" :cards="3" :columns="4" :heading="false" label="Loading the libraries" />
      <CardGrid v-else-if="shown.length" :columns="4">
        <LibraryCard
          v-for="library in shown"
          :key="library.id"
          :library="library"
          :cover="covers[library.id]"
          :modules="summaries[library.id]?.modules"
          :loading="!(library.id in summaries) && !serverError"
        />
        <AddCard v-if="!cantCreate" label="New library" description="A set of widgets an app loads" @click="creating = true" />
      </CardGrid>
      <BaseEmpty
        v-else-if="!serverError"
        variant="none"
        size="sm"
        icon="i-lucide-library"
        title="No libraries yet"
        description="A library is a set of widgets an app loads."
        :actions="cantCreate ? [] : [{ label: 'New library', icon: 'i-lucide-plus', color: 'neutral', onClick: () => (creating = true) }]"
      />
    </section>
  </AppPage>
  <NewLibraryModal v-model:open="creating" />
</template>

<style scoped>
.home-hero {
  --page-hero-mark-size: 2.75rem;
  --page-hero-mark-gap: 1rem;
  --page-hero-below-gap: 1.5rem;
}
.home-libraries {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
</style>
