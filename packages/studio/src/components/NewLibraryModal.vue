<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BaseFormField, EditorSegmented, NameIdModal, useAction, useNotify } from '@curlytail/pegboard'
import { startLibrary, templateOf } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { newLibraryProblem, startWithNote } from './newLibrary'

const open = defineModel<boolean>('open', { default: false })
const router = useRouter()
const notify = useNotify()
const host = useHost()

const name = ref('')
const id = ref('')
const problem = computed(() => newLibraryProblem(id.value, host.libraries.value))
const template = computed(() => templateOf(host.app.value))
const startWith = ref('template')
const START_WITH = [
  { value: 'template', label: 'The template', icon: 'i-lucide-layout-template' },
  { value: 'scratch', label: 'From scratch', icon: 'i-lucide-square-dashed' },
]
const fromTemplate = computed(() => startWith.value === 'template')

// Made, started, listed, then opened: a few round trips on a deployed studio, so Create says it's busy.
const create = useAction(async () => {
  try {
    const library = await host.client.createLibrary(id.value, name.value)
    await startLibrary(host.client, library.id, template.value, fromTemplate.value)
    await host.refreshLibraries()
    open.value = false
    name.value = ''
    await router.push({ name: 'dashboard', params: { library: library.id } })
  } catch (error) {
    notify.failed(error)
  }
})
</script>

<template>
  <NameIdModal
    v-model:open="open"
    v-model:name="name"
    v-model:id="id"
    title="New library"
    placeholder="Sport"
    description="A set of widgets an app loads, with its own drafts and look."
    :id-description="`Apps load it from /published/${id || '<id>'}/index.json`"
    :error="problem"
    :limit="63"
    :busy="create.running"
    @create="create.run"
  >
    <BaseFormField v-if="template.widgets.length" label="Start with" :description="startWithNote(fromTemplate, template.widgets.length)">
      <EditorSegmented v-model="startWith" label="Start with" :items="START_WITH" fill />
    </BaseFormField>
  </NameIdModal>
</template>
