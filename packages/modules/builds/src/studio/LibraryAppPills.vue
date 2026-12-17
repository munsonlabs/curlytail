<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { BaseBadge } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'
import './buildsIcons'
import type { BuildsAppService, ReadLibraryApp, ReadLibraryApps } from '../types/index'

const props = defineProps<{ library: string }>()
const app = useHost().service<BuildsAppService>('app')!

const apps = ref<ReadLibraryApps>()
onMounted(async () => (apps.value = await app.libraryApps(props.library).catch(() => undefined)))

const what = (one: ReadLibraryApp) => {
  const appJson = one.installed?.appJson
  return appJson ? `${appJson.name} ${appJson.label ?? appJson.version}` : 'can’t be read'
}
const pills = computed(() =>
  (apps.value?.apps ?? []).map((one) => ({
    name: one.name,
    label: apps.value!.apps.length > 1 ? `${one.name}: ${what(one)}` : what(one),
    problem: !one.installed,
  })),
)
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
