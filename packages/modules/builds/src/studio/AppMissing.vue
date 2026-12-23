<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseEmpty, useAction } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'
import './buildsIcons'
import { ownerOf } from '@curlytail/sdk/api'
import { trimmed } from '../appList'
import { BUILDS_PATHS } from '../paths'
import type { BuildsAppService, ReadLibraryApps } from '../types/index'
import { appServiceOf } from './appService'
import LibraryApps from './LibraryApps.vue'

const props = withDefaults(defineProps<{ library?: string; problem?: string }>(), { library: '', problem: '' })
const host = useHost()
const app = appServiceOf(host)
// What's said of a library it can't open: its app couldn't be loaded, or it names none.
const said = computed(() =>
  props.problem
    ? {
        title: 'Its app couldn’t be loaded',
        description: `${props.problem}${app.following ? ' This opens on its own once it’s installed there.' : ''}`,
      }
    : {
        title: 'This library names no app',
        description: 'Say where its app is installed: the address its app.json is at. The library opens with that app’s kit and samples.',
      },
)
const address = computed(() => (props.library ? app.addressOf(props.library) : undefined))

// Where a new library's app is offered, when this one names none or another that didn't load, to whoever can name it.
const offer = computed(() => {
  const offered = props.library && host.access.canCall(`PUT ${BUILDS_PATHS.library}`, props.library) ? app.offeredAddress() : ''
  return offered && offered !== trimmed(address.value ?? '') && (!address.value || props.problem) ? offered : undefined
})
const using = useAction(() => app.setAddress(props.library, offer.value!))
const retrying = useAction(() => app.appAt(address.value!, { retry: true }))

// Drawn whole once the library's apps are read: centred on the page, it would move as their rows came in.
const apps = ref<ReadLibraryApps>()
const appsRead = ref(!props.library)
if (props.library)
  void app
    .libraryApps(props.library)
    .then((read) => (apps.value = read))
    .catch(() => {})
    .finally(() => (appsRead.value = true))

const actions = computed(() => [
  ...(offer.value
    ? [{ label: `Use ${offer.value}`, icon: 'i-lucide-package-check', color: 'neutral' as const, loading: using.running, onClick: using.run }]
    : []),
  ...(address.value && props.problem
    ? [
        {
          label: 'Try again',
          icon: 'i-lucide-refresh-cw',
          color: 'neutral' as const,
          variant: 'soft' as const,
          loading: retrying.running,
          onClick: retrying.run,
        },
      ]
    : []),
  { label: 'Every library', icon: 'i-lucide-arrow-left', color: 'neutral' as const, variant: 'ghost' as const, to: { name: 'home' } },
])
</script>

<template>
  <div v-if="appsRead" class="app-missing">
    <BaseEmpty variant="none" icon="i-lucide-package-x" :title="said.title" :description="said.description" :actions="actions" />
    <LibraryApps v-if="library" :library="ownerOf(library)" :read="apps" class="app-missing-apps" />
  </div>
</template>

<style scoped>
.app-missing {
  display: flex;
  width: 100%;
  max-width: 44rem;
  flex-direction: column;
  gap: 1.5rem;
  padding: 3rem 1rem;
}
</style>
