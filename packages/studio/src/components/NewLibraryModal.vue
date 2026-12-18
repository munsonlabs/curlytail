<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { BaseFormField, BaseInput, EditorSegmented, NameIdModal, useAction, useNotify } from '@curlytail/pegboard'
import { startLibrary, templateOf } from '@curlytail/editor'
import { type AppService, type HostApp, useHost } from '@curlytail/editor/host'
import { webAddressProblem } from '@munsonlabs/sitereader/names'
import { addressError, addressNote, cleanAddress, newLibraryProblem, startWithNote } from './newLibrary'

const open = defineModel<boolean>('open', { default: false })
const router = useRouter()
const notify = useNotify()
const host = useHost()

const name = ref('')
const id = ref('')
const problem = computed(() => newLibraryProblem(id.value, host.libraries.value))

// Where a module gives each library its own app (builds), a new one says where it's installed, and starts from its template.
const apps = host.service<AppService>('app')
const asksForApp = !!(apps?.appAt && apps.setAddress)
const address = ref('')
const addressApp = shallowRef<HostApp>()
const reading = ref(false)
watch(open, (opened) => {
  if (opened && asksForApp && !address.value) address.value = apps.offeredAddress()
})
watch(address, (typed, _before, onCleanup) => {
  const given = cleanAddress(typed)
  addressApp.value = undefined
  reading.value = !!given && !webAddressProblem(given)
  if (!asksForApp || !reading.value) return
  let stale = false
  const wait = setTimeout(async () => {
    const app = await apps.appAt(given, { retry: true })
    if (stale) return
    addressApp.value = app
    reading.value = false
  }, 400)
  onCleanup(() => {
    stale = true
    clearTimeout(wait)
  })
})
const read = computed(() => ({
  address: address.value,
  loading: reading.value,
  app: addressApp.value,
  problem: apps?.problemAt(cleanAddress(address.value)),
}))
const addressSaid = computed(() => addressNote(read.value))
const addressWrong = computed(() => (asksForApp ? addressError(read.value, !!host.app.value) : undefined))

const startingApp = computed(() => (asksForApp && cleanAddress(address.value) ? addressApp.value : host.app.value))
const template = computed(() => templateOf(startingApp.value))
const startWith = ref('template')
const START_WITH = [
  { value: 'template', label: 'The template', icon: 'i-lucide-layout-template' },
  { value: 'scratch', label: 'From scratch', icon: 'i-lucide-square-dashed' },
]
const fromTemplate = computed(() => startWith.value === 'template')

async function start(library: string) {
  const given = cleanAddress(address.value)
  if (asksForApp && given) await apps.setAddress(library, given)
  await startLibrary(host.client, library, template.value, fromTemplate.value)
}

// Made, named its app, started, listed, then opened: a few round trips on a deployed studio, so Create says it's busy.
// Once made, it's listed and opened whatever fails after, as Create again would find it taken; its overview finishes it.
const create = useAction(async () => {
  const library = await host.client.createLibrary(id.value, name.value).catch((error: unknown) => void notify.failed(error))
  if (!library) return
  await start(library.id).catch(notify.failing(`${name.value} is made, but starting it failed`))
  await host.refreshLibraries().catch(notify.failed)
  open.value = false
  name.value = ''
  await router.push({ name: 'overview', params: { library: library.id } })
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
    :ready="!addressWrong && !reading"
    @create="create.run"
  >
    <BaseFormField v-if="asksForApp" label="Its app" :description="addressSaid" :error="addressWrong">
      <BaseInput v-model="address" type="url" placeholder="https://app.example.com/curlytail" aria-label="Its app" class="new-library-address" />
    </BaseFormField>
    <BaseFormField v-if="template.widgets.length" label="Start with" :description="startWithNote(fromTemplate, template.widgets.length)">
      <EditorSegmented v-model="startWith" label="Start with" :items="START_WITH" fill />
    </BaseFormField>
  </NameIdModal>
</template>

<style scoped>
.new-library-address {
  width: 100%;
}
</style>
