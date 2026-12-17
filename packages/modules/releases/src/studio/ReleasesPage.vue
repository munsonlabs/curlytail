<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AppPage } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, CardGridSkeleton, EditorSegmented } from '@curlytail/pegboard'
import DeployList from './DeployList.vue'
import DraftHistory from './DraftHistory.vue'
import ReleaseList from './ReleaseList.vue'
import type { ReleasesService } from './service'

// `/libraries/<library>/releases`: its releases, each never changing once published; with `?view=deploys`, every time
// a channel was pointed at one; with `?view=history`, the drafts as they were saved, to go back to.
const releases = useHost().service<ReleasesService>('releases')!
const route = useRoute()
const router = useRouter()
const library = String(route.params.library)
const loaded = ref(false)
void releases
  .refreshPublished(library)
  .catch(() => undefined)
  .finally(() => (loaded.value = true))

const VIEWS = [
  { value: 'releases', label: 'Releases', icon: 'i-lucide-package' },
  { value: 'deploys', label: 'Deploys', icon: 'i-lucide-radio' },
  { value: 'history', label: 'History', icon: 'i-lucide-history' },
]
const DESCRIPTIONS: Record<string, string> = {
  releases: 'A release never changes once published. Making one live is how it reaches readers; making an earlier one live is a rollback.',
  deploys: 'Every time a channel was pointed at a release, newest first. Go back to an earlier one from here.',
  history:
    'The drafts, theme and layouts as they were saved, a snapshot every few minutes of editing. Restore one to go back: what it replaces is kept too.',
}
const view = computed({
  get: () => (VIEWS.some((each) => each.value === route.query.view) ? String(route.query.view) : 'releases'),
  set: (value: string) => void router.replace({ query: { ...route.query, view: value === 'releases' ? undefined : value } }),
})
</script>

<template>
  <AppPage title="Releases" :description="DESCRIPTIONS[view]">
    <template #aside>
      <EditorSegmented v-model="view" label="What to show" :items="VIEWS" />
    </template>
    <template #actions>
      <BaseButton label="Open the studio" icon="i-lucide-pencil-ruler" size="sm" color="neutral" :to="{ name: 'edit', params: { library } }" />
    </template>
    <DraftHistory v-if="view === 'history'" :library="library" />
    <CardGridSkeleton v-else-if="!loaded" label="Loading the releases" />
    <DeployList v-else-if="view === 'deploys'" :library="library" />
    <ReleaseList v-else :library="library" />
  </AppPage>
</template>
