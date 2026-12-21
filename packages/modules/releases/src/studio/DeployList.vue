<script setup lang="ts">
import { computed, ref } from 'vue'
import { useHost } from '@curlytail/editor/host'
import {
  BaseButton,
  BaseEmpty,
  type DataTableColumn,
  DataTable,
  EditorSegmented,
  StatusDot,
  formatWhen,
  useNotify,
  useToaster,
} from '@curlytail/pegboard'
import { RELEASES_PATHS } from '../paths'
import type { Deployment } from '../types/index'
import type { ReleasesService } from './service'

// Every time one of the library's channels was pointed at a release, newest first: an earlier one can be gone back
// to, Live rolled back to it or Preview given it again.
const props = defineProps<{ library: string }>()
const host = useHost()
const releases = host.service<ReleasesService>('releases')!
const canPublish = computed(() => host.access.canCall(`POST ${RELEASES_PATHS.channel}`, props.library))
const { published } = releases
const toast = useToaster()
const notify = useNotify()

const LABELS = { live: 'Live', preview: 'Preview' } as const
const filter = ref('all')
const rows = computed(() =>
  published.deployments.map((each, at) => ({ ...each, at, current: published.deployments.find((other) => other.channel === each.channel) === each })),
)
const shown = computed(() => rows.value.filter((each) => filter.value === 'all' || each.channel === filter.value))
const COLUMNS: DataTableColumn[] = [
  { key: 'channel', label: 'Channel' },
  { key: 'release', label: 'Release' },
  { key: 'deployedAt', label: 'When' },
  { key: 'again', label: '', align: 'end' },
]

const going = ref<number>()
async function again(row: Deployment & { at: number }) {
  going.value = row.at
  try {
    await releases.deploy(row.release, row.channel, props.library)
    toast.add({ title: `${LABELS[row.channel]} is release ${row.release} again`, icon: row.channel === 'live' ? 'i-lucide-radio' : 'i-lucide-eye' })
  } catch (error) {
    notify.failed(error)
  } finally {
    going.value = undefined
  }
}
</script>

<template>
  <BaseEmpty
    v-if="!published.deployments.length"
    variant="none"
    size="sm"
    icon="i-lucide-radio"
    title="Nothing deployed yet"
    description="Publish, and each time a channel is pointed at a release is here."
  />
  <section v-else class="deploy-list">
    <EditorSegmented
      v-model="filter"
      label="Channel"
      :items="[
        { value: 'all', label: 'All' },
        { value: 'live', label: 'Live' },
        { value: 'preview', label: 'Preview' },
      ]"
    />
    <DataTable :items="shown" :columns="COLUMNS" row-key="at" caption="Deploys, newest first">
      <template #cell-channel="{ row }">
        <StatusDot :color="row.channel === 'live' ? 'success' : 'primary'" :halo="row.current" class="deploy-list-channel">{{
          LABELS[row.channel]
        }}</StatusDot>
      </template>
      <template #cell-release="{ row }">Release {{ row.release }}{{ row.current ? ', now' : '' }}</template>
      <template #cell-deployedAt="{ row }">{{ formatWhen(row.deployedAt) }}</template>
      <template #cell-again="{ row }">
        <BaseButton
          v-if="!row.current && canPublish"
          :label="row.channel === 'live' ? 'Roll back to this' : 'Put it back'"
          :icon="row.channel === 'live' ? 'i-lucide-undo-2' : 'i-lucide-eye'"
          size="xs"
          color="neutral"
          variant="soft"
          :loading="going === row.at"
          :disabled="going !== undefined"
          @click="again(row)"
        />
      </template>
    </DataTable>
  </section>
</template>

<style scoped>
.deploy-list {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
}
.deploy-list > :deep(:last-child) {
  align-self: stretch;
}
.deploy-list-channel {
  display: flex;
}
</style>
