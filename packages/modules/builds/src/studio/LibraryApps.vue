<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { BaseButton, Card, LoadError, useNotify } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'
import './buildsIcons'
import { FIRST_APP, editedApp, withApp, withoutApp } from '../appList'
import type { BuildsAppService, LibraryApps, ReadLibraryApps } from '../types/index'
import AppRow from './AppRow.vue'

// `read`, its apps when they've been read already, drawn with the card.
const props = defineProps<{ library: string; read?: ReadLibraryApps }>()
const app = useHost().service<BuildsAppService>('app')!
const notify = useNotify()

const apps = ref<ReadLibraryApps | undefined>(props.read)
const problem = ref('')
const adding = ref(false)

async function readApps() {
  try {
    apps.value = await app.libraryApps(props.library)
    problem.value = ''
  } catch (error) {
    problem.value = (error as Error).message
  }
}
onMounted(() => props.read || readApps())

// A library drawn with one app is drawn again with another: what's open now was made with the one it had.
async function save(next: LibraryApps, said: string) {
  const editedBefore = app.addressOf(props.library)
  try {
    apps.value = await app.setApps(props.library, next)
    adding.value = false
    notify(said)
    if (editedBefore && app.addressOf(props.library) !== editedBefore) location.reload()
  } catch (error) {
    notify.failed(error)
  }
}
</script>

<template>
  <Card
    title="Apps"
    description="Where this library’s app is installed: the address its app.json is at. It’s edited with one of them, and every one shows readers what’s live."
    icon="i-lucide-app-window"
    variant="raised"
  >
    <LoadError v-if="problem" icon="i-lucide-server-off" title="Its apps couldn’t be read" :description="problem" :retry="readApps" />
    <template v-else-if="apps">
      <ul class="library-apps">
        <AppRow
          v-for="one in apps.apps"
          :key="one.name"
          :app="one"
          :edited="one === editedApp(apps)"
          :removable="apps.apps.length > 1"
          :save="(changed) => save(withApp(apps!, changed, one.name), `${changed.name} saved`)"
          :remove="() => save(withoutApp(apps!, one.name), `${one.name} removed`)"
          :edit-with="() => save({ apps: apps!.apps, edit: one.name }, `Edited with ${one.name}`)"
        />
        <AppRow
          v-if="adding || !apps.apps.length"
          :named="apps.apps.length ? '' : FIRST_APP"
          :save="(added) => save(withApp(apps!, added), `${added.name} added`)"
          :cancel="apps.apps.length ? () => (adding = false) : undefined"
        />
      </ul>
      <BaseButton
        v-if="apps.apps.length && !adding"
        label="Add an app"
        icon="i-lucide-plus"
        size="sm"
        color="neutral"
        variant="soft"
        class="library-apps-add"
        @click="adding = true"
      />
    </template>
  </Card>
</template>

<style scoped>
.library-apps {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.library-apps-add {
  margin-top: 1rem;
}
</style>
