<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ModuleParts } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'

const host = useHost()
const library = String(useRoute().params.library)
const widgets = ref()
const problem = ref('')

onMounted(async () => {
  widgets.value = await host.client.drafts(library).catch((error) => ((problem.value = error.message), []))
})
</script>

<template>
  <h1 class="dashboard-title">{{ library }}</h1>
  <p v-if="problem" class="dashboard-problem" role="alert">{{ problem }}</p>
  <p v-else-if="widgets" class="dashboard-widgets">
    {{ widgets.length ? `${widgets.length} widgets saved.` : 'No widgets saved yet: the app’s own start it.' }}
    <RouterLink :to="{ name: 'edit', params: { library } }">Edit them</RouterLink>
  </p>
  <ModuleParts place="library-overview" :library="library" />
</template>

<style scoped>
.dashboard-title {
  margin: 0 0 0.5rem;
  font-size: 1.4rem;
}
.dashboard-problem {
  color: #dc2626;
}
.dashboard-widgets {
  color: GrayText;
}
</style>
