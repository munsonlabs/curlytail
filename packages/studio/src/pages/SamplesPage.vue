<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AppPage } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import {
  BaseAlert,
  BaseButton,
  BaseFormField,
  BaseTextarea,
  Card,
  DataTable,
  DisabledReason,
  plural,
  useAction,
  useNotify,
  useToaster,
} from '@curlytail/pegboard'
import { type Feed, PATHS } from '@curlytail/sdk/api'
import { samplesFrom } from '@curlytail/sdk/client'
import FeedRow from '../components/FeedRow.vue'

const library = String(useRoute().params.library)
const host = useHost()
const cantEdit = computed(() => host.access.whyNotCall(`PUT ${PATHS.samples}`, library))
// The frame draws this page only once the library's app is in. A library that's part of another, a webview's, keeps
// no feeds or pasted samples of its own, so it's sent to its overview: any other's workspace keeps both.
const workspace = host.workspaceFor(library)!
if (workspace.owner) void useRouter().replace({ name: 'overview', params: { library } })
const { samples } = workspace
const feeds = computed(() => workspace.feeds?.value ?? [])
const ownSamples = computed(() => !!workspace.ownSamples?.value)
const toast = useToaster()
const notify = useNotify()

const asText = () => JSON.stringify(samples.value, null, 2)
const text = ref(asText())
// They arrive a moment after the page: shown as they do, unless something's been typed over them.
watch(samples, (_, before) => {
  if (text.value === JSON.stringify(before, null, 2)) text.value = asText()
})
const parsed = computed(() => {
  try {
    return samplesFrom(JSON.parse(text.value || '[]'))
  } catch (error) {
    return { error: (error as Error).message }
  }
})
const changed = computed(() => !parsed.value.error && JSON.stringify(parsed.value.list) !== JSON.stringify(samples.value))

interface Row {
  key: string
  url: string
  label: string
}
let made = 0
const rowOf = (feed: Partial<Feed> = {}): Row => ({ key: feed.id ?? `new-${++made}`, url: feed.url ?? '', label: feed.label ?? '' })
const rows = ref<Row[]>([rowOf()])
// The library's arrive a moment after the page: shown as they do, unless rows have been typed in since.
let typed = false
watch(
  feeds,
  (now) => {
    if (!typed && now.length) rows.value = now.map(rowOf)
  },
  { immediate: true },
)
function change(row: Row, feed: { url: string; label: string }) {
  typed = true
  Object.assign(row, feed)
}
function remove(row: Row) {
  typed = true
  rows.value = rows.value.filter((each) => each !== row)
}
const loadedFor = (row: Row) => feeds.value.find((feed) => feed.url === row.url.trim())
const wanted = computed(() => rows.value.filter((row) => row.url.trim()).map(({ url, label }) => ({ url: url.trim(), label })))

const loadError = ref('')
const load = useAction(async () => {
  loadError.value = ''
  const result = await workspace.setFeeds!(wanted.value).catch((error: unknown) => void notify.failed(error))
  if (!result) return
  if (result.error) return void (loadError.value = result.error)
  typed = false
  text.value = asText()
  const down = result.loaded.filter((feed) => feed.error).length
  toast.add({
    title: `Drawing with ${samples.value.length} from ${plural(result.loaded.length, 'feed')}`,
    description: down ? `${down} didn’t load: see its row` : undefined,
    icon: 'i-lucide-cloud-download',
  })
})

async function saved(saving: Promise<void>) {
  try {
    await saving
    return true
  } catch (error) {
    notify.failed(error)
    return false
  }
}
const save = useAction(async () => {
  if (!(await saved(workspace.setSamples(parsed.value.list ?? [])))) return
  text.value = asText()
  toast.add({ title: `Drawing with ${plural(samples.value.length, 'sample')}`, icon: 'i-lucide-check' })
})
const reset = useAction(async () => {
  if (!(await saved(workspace.resetSamples!()))) return
  typed = false
  rows.value = [rowOf()]
  text.value = asText()
  toast.add({ title: 'Back to the kit’s samples', icon: 'i-lucide-rotate-ccw' })
})

const COLUMNS = [
  { key: 'id', label: 'Id' },
  { key: 'type', label: 'Type' },
]
const listed = computed(() =>
  samples.value.map((sample, at) => {
    const id = workspace.sampleKey(sample)
    const type = workspace.sampleType(sample)
    return { key: at, id: String(id ?? '—'), type: String(type ?? '') }
  }),
)
const source = computed(() => (feeds.value.length ? 'from its feeds' : ownSamples.value ? 'pasted here' : 'the kit’s'))
</script>

<template>
  <AppPage
    title="Samples"
    description="What this library’s widgets are drawn with, in the studio and on its pages. Load its app’s own from its feeds, as many as it has, or paste some; they’re kept with the library."
  >
    <template #actions>
      <BaseButton
        v-if="ownSamples && !cantEdit"
        label="Use the kit’s"
        icon="i-lucide-rotate-ccw"
        size="sm"
        color="neutral"
        variant="ghost"
        :loading="reset.running"
        :disabled="save.running"
        @click="reset.run"
      />
      <DisabledReason v-slot="{ off }" :reason="cantEdit">
        <BaseButton
          label="Save"
          icon="i-lucide-check"
          size="sm"
          color="neutral"
          :loading="save.running"
          :disabled="off || !changed || reset.running"
          @click="save.run"
        />
      </DisabledReason>
    </template>
    <BaseAlert v-if="cantEdit" color="neutral" variant="subtle" icon="i-lucide-lock" title="Yours to look at" :description="cantEdit" />

    <Card
      variant="outline"
      title="Feeds"
      :description="
        feeds.length
          ? `From ${feeds.length === 1 ? feeds[0]!.url : `${feeds.length} feeds, each story once`}: read again each time the library opens.`
          : 'Draw with your app’s real data: its feeds’ addresses (a home page’s, a section’s). Each has to allow this site (CORS).'
      "
    >
      <form class="samples-feeds" @submit.prevent="load.run">
        <FeedRow
          v-for="row in rows"
          :key="row.key"
          :feed="row"
          :loaded="loadedFor(row)"
          :removable="rows.length > 1"
          @change="change(row, $event)"
          @remove="remove(row)"
        />
        <BaseFormField :error="loadError || undefined">
          <div class="samples-feeds-actions">
            <BaseButton label="Add a feed" icon="i-lucide-plus" size="sm" color="neutral" variant="ghost" @click="rows.push(rowOf())" />
            <BaseButton
              type="submit"
              label="Load"
              icon="i-lucide-cloud-download"
              size="sm"
              color="neutral"
              :loading="load.running"
              :disabled="!!cantEdit || !wanted.length"
            />
          </div>
        </BaseFormField>
      </form>
    </Card>

    <div class="samples-body">
      <BaseFormField
        label="Samples, as JSON"
        :description="parsed.error ? undefined : `${plural(parsed.list!.length, 'sample')} · ${source}`"
        :error="parsed.error"
      >
        <BaseTextarea v-model="text" :rows="24" autoresize :maxrows="40" class="samples-text" :ui="{ base: 'samples-text-field' }" />
      </BaseFormField>
      <DataTable
        :items="listed"
        :columns="COLUMNS"
        row-key="key"
        caption="The samples drawn with"
        empty="None: widgets have nothing to draw."
        size="sm"
      />
    </div>
  </AppPage>
</template>

<style scoped>
.samples-feeds {
  display: grid;
  gap: 0.5rem;
}
.samples-feeds-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
.samples-body {
  display: grid;
  gap: 1rem;
  align-items: start;
}
.samples-text {
  width: 100%;
}
.samples-text :deep(.samples-text-field) {
  font-family: var(--editor-font-mono);
  font-size: 0.75rem;
}
@media (min-width: 64rem) {
  .samples-body {
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  }
}
</style>
