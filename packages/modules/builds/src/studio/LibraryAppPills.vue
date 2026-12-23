<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { BaseBadge } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'
import './buildsIcons'
import type { BuildsAppService, ReadLibraryApp, ReadLibraryApps } from '../types/index'
import { appServiceOf } from './appService'

const props = defineProps<{ library: string }>()
const app = appServiceOf(useHost())

// Read before it's drawn, so the overview's pills (in a Suspense) come in together, none moving another.
const apps: ReadLibraryApps | undefined = await app.libraryApps(props.library).catch(() => undefined)

const what = (one: ReadLibraryApp) => {
  const appJson = one.installed?.appJson
  return appJson ? `${appJson.name} ${appJson.label ?? appJson.version}` : 'can’t be read'
}
const pills = (apps?.apps ?? []).map((one, _, all) => ({
  name: one.name,
  label: all.length > 1 ? `${one.name}: ${what(one)}` : what(one),
  problem: !one.installed,
}))
</script>

<template>
  <RouterLink
    v-for="pill in pills"
    :key="pill.name"
    :to="{ name: 'library-settings', params: { library } }"
    class="library-app-pill"
    :aria-label="`${pill.label}: its apps`"
  >
    <BaseBadge :color="pill.problem ? 'error' : 'neutral'" variant="quiet" icon="i-lucide-app-window" :label="pill.label" />
  </RouterLink>
</template>

<style scoped>
.library-app-pill {
  display: inline-flex;
  border-radius: 999px;
}
</style>
