<script setup>
import { onMounted, ref, shallowRef } from 'vue'
import { createPublication } from '@curlytail/core/editing'
import { CurlytailStudio } from '@curlytail/editor'
import { loadAppAt } from './install/loadApp.js'
import { publishedFolder, publishedWidgets } from './install/publishedWidgets.js'
import { publishLibrary } from './server.js'

// The app's address the studio was built with, for it to open first.
const address = ref(import.meta.env.VITE_APP_ADDRESS ?? '')
const loading = ref(false)
const problem = ref('')
// Shallow: a kit's blocks are components, which must never be made reactive.
const opened = shallowRef()
const widgets = shallowRef([])
const published = ref('')

async function load() {
  const at = address.value.trim().replace(/\/+$/, '')
  if (!at) return
  loading.value = true
  problem.value = ''
  published.value = ''
  const { app, problem: why } = await loadAppAt(at)
  const fromServer = app ? await publishedWidgets(app.kit, app.id) : []
  problem.value = why ?? ''
  opened.value = app && { app, fromPublished: fromServer.length > 0 }
  widgets.value = fromServer.length ? fromServer : (app?.widgets ?? [])
  loading.value = false
}

async function publish() {
  const { app } = opened.value
  published.value = await publishLibrary(createPublication(app.kit, widgets.value, { publishedAt: new Date() }), publishedFolder(app.id))
}

onMounted(load)
</script>

<template>
  <main class="studio-page">
    <form class="studio-app" @submit.prevent="load">
      <label class="studio-app-label" for="app-address">App</label>
      <input id="app-address" v-model="address" class="studio-app-address" type="url" placeholder="https://app.example.com/curlytail" />
      <button class="studio-app-load" type="submit" :disabled="loading">Load</button>
    </form>
    <p v-if="problem" class="studio-app-problem" role="alert">{{ problem }}</p>
    <template v-if="opened">
      <p class="studio-app-opened">
        {{ opened.app.name }} ({{ opened.app.version }}), its kit from {{ opened.app.address }}:
        {{
          opened.fromPublished
            ? `its widgets as published at ${publishedFolder(opened.app.id)}`
            : `its kit’s own widgets, as nothing is published at ${publishedFolder(opened.app.id)} yet`
        }}
      </p>
      <CurlytailStudio
        :key="`${opened.app.address} ${opened.app.version}`"
        v-model:widgets="widgets"
        :kit="opened.app.kit"
        :samples="opened.app.samples"
      />
      <button class="studio-publish" type="button" @click="publish">Publish the library</button>
      <p class="studio-published" aria-live="polite">{{ published }}</p>
    </template>
    <p v-else-if="!loading && !problem" class="studio-app-none">
      Enter an app’s address to edit its widgets with its own kit: where its build installed it, the folder holding app.json.
    </p>
  </main>
</template>

<style>
body {
  margin: 0;
}
</style>

<style scoped>
.studio-page {
  display: grid;
  gap: 0.75rem;
  padding: 1rem;
}
.studio-app {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
.studio-app-label {
  font-weight: 600;
}
.studio-app-address {
  flex: 1;
  font: inherit;
  padding: 0.3rem 0.5rem;
}
.studio-app-problem {
  margin: 0;
  color: #dc2626;
}
.studio-app-opened,
.studio-app-none,
.studio-published {
  margin: 0;
  color: GrayText;
}
.studio-publish {
  justify-self: start;
  font: inherit;
  padding: 0.3rem 0.9rem;
}
</style>
