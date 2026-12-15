<script setup lang="ts">
import type { Definition } from '@curlytail/core'
import { BaseAlert, BaseApp, BaseCaption, BaseEmpty, EditorBrand, StageFrame } from '@curlytail/pegboard'
import type { BaseColour } from '@curlytail/pegboard'
import { computed, onMounted, ref, shallowRef } from 'vue'
import AppEditor from './AppEditor.vue'
import StudioConnection from './StudioConnection.vue'
import StudioFrame from './StudioFrame.vue'
import StudioMark from './StudioMark.vue'
import { appAddress, rememberAddress, rememberedAddress } from './install/address'
import { loadAppAt } from './install/loadApp'
import { publishedFolder, publishedWidgets } from './install/publishedWidgets'
import { healthSentence, serverHealth } from './server'
import type { Health } from './server'
import type { LoadedApp } from './types'

interface OpenedApp {
  app: LoadedApp
  widgets: Definition[]
  fromPublished: boolean
}

const asked = ref(false)
const health = shallowRef<Health>()
const status = computed(() => (asked.value ? healthSentence(health.value) : 'Asking the server…'))
const statusWord = computed(() => {
  if (!asked.value) return 'Asking…'
  if (!health.value) return 'Offline'
  return health.value.storage ? 'Online' : 'No storage'
})
const statusColour = computed((): BaseColour => {
  if (!asked.value) return 'neutral'
  if (!health.value) return 'error'
  return health.value.storage ? 'success' : 'warning'
})
const address = ref(rememberedAddress())
const loading = ref(false)
const addressOpen = ref(false)
const problem = ref('')
// Shallow: a kit's blocks are components, which must never be made reactive.
const opened = shallowRef<OpenedApp>()

async function open(app: LoadedApp): Promise<OpenedApp> {
  const published = await publishedWidgets(app.kit, app.id)
  return published.length ? { app, widgets: published, fromPublished: true } : { app, widgets: app.widgets, fromPublished: false }
}

async function load() {
  const at = appAddress(address.value)
  if (!at) return
  rememberAddress(at)
  addressOpen.value = false
  loading.value = true
  problem.value = ''
  const loaded = await loadAppAt(at)
  if (loaded.problem !== undefined) problem.value = loaded.problem
  opened.value = loaded.problem === undefined ? await open(loaded.app) : undefined
  loading.value = false
}

onMounted(async () => {
  if (address.value) void load()
  health.value = await serverHealth()
  asked.value = true
})
</script>

<template>
  <BaseApp>
    <AppEditor v-if="opened" :key="`${opened.app.address} ${opened.app.version}`" :app="opened.app" :widgets="opened.widgets">
      <template #start>
        <EditorBrand class="studio-home" as="h1" name="Curlytail" :ui="{ name: 'studio-name' }">
          <template #mark><StudioMark /></template>
        </EditorBrand>
      </template>
      <template #end>
        <StudioConnection
          v-model:address="address"
          v-model:open="addressOpen"
          :app-name="opened.app.name"
          :loading
          :status
          :status-word="statusWord"
          :status-colour="statusColour"
          @load="load"
        />
      </template>
      <template #note>
        <BaseCaption
          class="studio-app-opened"
          icon="i-lucide-globe"
          :text="`${opened.app.name} (${opened.app.version}), its kit from ${opened.app.address}: ${
            opened.fromPublished
              ? `its widgets as published at ${publishedFolder(opened.app.id)}`
              : `its kit’s own widgets, as nothing is published at ${publishedFolder(opened.app.id)} yet`
          }`"
        />
      </template>
    </AppEditor>
    <StudioFrame v-else>
      <template #start>
        <EditorBrand class="studio-home" as="h1" name="Curlytail" :ui="{ name: 'studio-name' }">
          <template #mark><StudioMark /></template>
        </EditorBrand>
      </template>
      <template #end>
        <StudioConnection
          v-model:address="address"
          v-model:open="addressOpen"
          :loading
          :status
          :status-word="statusWord"
          :status-colour="statusColour"
          @load="load"
        />
      </template>
      <template #stage>
        <StageFrame>
          <div class="studio-none">
            <BaseAlert
              v-if="problem"
              class="studio-app-problem"
              role="alert"
              color="error"
              variant="soft"
              icon="i-lucide-circle-alert"
              :title="problem"
            />
            <BaseEmpty
              v-else-if="!loading"
              class="studio-app-none"
              icon="i-lucide-globe"
              title="No app open"
              description="Enter an app’s address to edit its widgets with its own kit: where its build installed it, its folder holding app.json."
              variant="none"
              :actions="[
                { label: 'Open an app', icon: 'i-lucide-globe', color: 'neutral', class: 'studio-app-start', onClick: () => (addressOpen = true) },
              ]"
            />
          </div>
        </StageFrame>
      </template>
    </StudioFrame>
  </BaseApp>
</template>

<style scoped>
.studio-none {
  margin: auto;
}
</style>
