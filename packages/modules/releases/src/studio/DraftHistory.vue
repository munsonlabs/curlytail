<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { type HistoryEntry, PATHS } from '@curlytail/sdk/api'
import { useHost } from '@curlytail/editor/host'
import { type SavedVersion, VersionHistory, formatWhen, useNotify, useToaster } from '@curlytail/pegboard'
import { describeChanges, snapshotChanges } from './draftHistory'

// The drafts as they were saved, newest first. Picking one says what restoring it would change; restoring keeps what
// it replaced as a snapshot too, so Undo puts it back.
const props = defineProps<{ library: string }>()
const { access, client } = useHost()
const toast = useToaster()
const notify = useNotify()

const history = ref<HistoryEntry[]>([])
const loaded = ref(false)
async function load() {
  history.value = await client.history(props.library)
  loaded.value = true
}
void load().catch((error) => notify.failed(error))

const versions = computed((): SavedVersion[] =>
  history.value.map((entry) => ({
    id: entry.id,
    at: entry.at,
    ...(entry.updatedAt && { updatedAt: entry.updatedAt }),
    ...(entry.restoredFrom && { detail: `restored from ${formatWhen(entry.restoredFrom)}` }),
  })),
)

const picked = ref<string | number>()
const summary = ref('')
watch(picked, async (id) => {
  summary.value = ''
  if (id === undefined) return
  try {
    const [snapshot, drafts, theme, layouts] = await Promise.all([
      client.snapshot(props.library, String(id)),
      client.drafts(props.library),
      client.theme(props.library),
      client.layouts(props.library),
    ])
    if (picked.value === id) summary.value = describeChanges(snapshotChanges(snapshot, { drafts, theme, layouts }))
  } catch (error) {
    notify.failed(error)
  }
})

const restoring = ref(false)
async function restore(version: SavedVersion) {
  restoring.value = true
  try {
    await client.restoreHistory(props.library, String(version.id))
    await load()
    const replaced = history.value[1]
    const title = `The drafts are as they were at ${formatWhen(version.at)}`
    if (replaced) notify.undoable(title, () => restore({ id: replaced.id, at: replaced.at }), { icon: 'i-lucide-history' })
    else toast.add({ title, icon: 'i-lucide-history' })
    picked.value = undefined
  } catch (error) {
    notify.failed(error)
  } finally {
    restoring.value = false
  }
}
</script>

<template>
  <VersionHistory
    v-model:picked="picked"
    :versions="versions"
    :current="history[0]?.id"
    :restoring="restoring"
    :restore-disabled="!access.canCall(`POST ${PATHS.restoreHistory}`, library) || !summary || summary.startsWith('The same')"
    :loading="!loaded"
    empty-description="Each few minutes of editing is kept here as it’s saved."
    @restore="restore"
  >
    <template #picked>
      <p class="draft-history-summary">{{ summary || 'Comparing with the drafts now…' }}</p>
    </template>
  </VersionHistory>
</template>

<style scoped>
.draft-history-summary {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
</style>
