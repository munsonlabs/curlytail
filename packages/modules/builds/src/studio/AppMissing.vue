<script setup lang="ts">
import { computed } from 'vue'
import { BaseEmpty, useAction } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'
import './buildsIcons'
import { ownerOf } from '@curlytail/sdk/api'
import { trimmed } from '../appList'
import type { BuildsAppService } from '../types/index'
import { missingApp } from './appMissing'
import LibraryApps from './LibraryApps.vue'

const props = withDefaults(defineProps<{ library?: string; problem?: string }>(), { library: '', problem: '' })
const app = useHost().service<BuildsAppService>('app')!
const said = computed(() => missingApp({ problem: props.problem, follows: app.following }))
const address = computed(() => (props.library ? app.addressOf(props.library) : undefined))

// Where a new library's app is offered, when this one names none or another that didn't load.
const offer = computed(() => {
  const offered = props.library ? app.offeredAddress() : ''
  return offered && offered !== trimmed(address.value ?? '') && (!address.value || props.problem) ? offered : undefined
})
const using = useAction(() => app.setAddress(props.library, offer.value!))
const retrying = useAction(() => app.appAt(address.value!, { retry: true }))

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
  <div class="app-missing">
    <BaseEmpty variant="none" icon="i-lucide-package-x" :title="said.title" :description="said.description" :actions="actions" />
    <LibraryApps v-if="library" :library="ownerOf(library)" class="app-missing-apps" />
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
