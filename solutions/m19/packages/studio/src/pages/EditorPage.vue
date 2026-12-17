<script setup>
import { onMounted, ref, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import { CurlytailStudio } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { publishLibrary } from './publish.js'

const host = useHost()
const library = String(useRoute().params.library)
const widgets = shallowRef([])
const ready = ref(false)
const said = ref('')

onMounted(async () => {
  await host.readApp()
  const saved = await host.client.drafts(library).catch(() => [])
  widgets.value = saved.length ? saved : (host.app.value?.widgets ?? [])
  ready.value = true
})

async function run(action) {
  said.value = ''
  try {
    said.value = await action()
  } catch (error) {
    said.value = error.message
  }
}

const save = () => run(async () => (await host.client.saveDrafts(library, widgets.value), 'Saved.'))
const publish = () => run(() => publishLibrary(host.client, host.app.value.kit, library, widgets.value))
</script>

<template>
  <p v-if="host.appProblem.value" class="editor-page-problem" role="alert">{{ host.appProblem.value }}</p>
  <p v-else-if="!host.app.value && ready" class="editor-page-none">
    This studio has no app built in: build it with VITE_APP_ADDRESS, the folder holding the app’s app.json.
  </p>
  <template v-else-if="ready">
    <CurlytailStudio v-model:widgets="widgets" :kit="host.app.value.kit" :samples="host.app.value.samples" />
    <div class="editor-page-actions">
      <button class="editor-page-save" type="button" @click="save">Save</button>
      <button class="editor-page-publish" type="button" @click="publish">Publish the library</button>
      <span class="editor-page-said" aria-live="polite">{{ said }}</span>
    </div>
  </template>
</template>

<style scoped>
.editor-page-problem {
  color: #dc2626;
}
.editor-page-none,
.editor-page-said {
  color: GrayText;
}
.editor-page-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  margin-top: 0.75rem;
}
</style>
