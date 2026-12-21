<script setup lang="ts">
import { computed, ref } from 'vue'
import { useHost } from '@curlytail/editor/host'
import type { Channel } from '@curlytail/sdk/api'
import {
  BaseBadge,
  BaseButton,
  BaseDropdownMenu,
  BaseEmpty,
  type BaseMenuItem,
  type DataTableColumn,
  DataTable,
  formatWhen,
  useNotify,
  useToaster,
} from '@curlytail/pegboard'
import { RELEASES_PATHS } from '../paths'
import type { DescribedRelease } from '../types/index'
import ReleasePanel from './ReleasePanel.vue'
import { releaseShown } from './releaseShown'
import { type ReleasesService, deployedToast } from './service'

// Every release, newest first: which channel it's on, its note, what it changed, the app it was made for, when. A row
// opens its details beside the table; its menu makes it live (an earlier one is a rollback), previews it or restores it.
const props = defineProps<{ library: string }>()
const host = useHost()
const releases = host.service<ReleasesService>('releases')!
const { published } = releases
const toast = useToaster()
const notify = useNotify()
const installed = computed(() => host.appOf(props.library))

// What's under way, as `<what>:<release>` (`live:4`): its button says so, and nothing else starts till it's done.
const doing = ref<string>()
async function work(key: string, task: () => Promise<void>) {
  if (doing.value) return
  doing.value = key
  try {
    await task()
  } catch (error) {
    notify.failed(error)
  } finally {
    doing.value = undefined
  }
}

const toChannel = (number: number, channel: Channel) =>
  work(`${channel}:${number}`, async () => {
    toast.add(deployedToast(number, channel, await releases.deploy(props.library, channel, number)))
  })

const restoredDescription = (takenOff: string[]) =>
  takenOff.length
    ? `It took ${takenOff.join(', ')} off the extensions, which Undo doesn't bring back: add ${takenOff.length === 1 ? 'it' : 'them'} again from Extensions.`
    : 'Open the editor to keep working from it.'

const toDrafts = (number: number) =>
  work(`drafts:${number}`, async () => {
    const { extensionsTakenOff, undo } = await releases.restore(props.library, number)
    notify.undoable(`The drafts are release ${number} again`, () => undoRestore(number, undo), {
      description: restoredDescription(extensionsTakenOff),
      icon: 'i-lucide-archive-restore',
    })
  })

const undoRestore = (number: number, undo: () => Promise<void>) =>
  work(`drafts:${number}`, async () => {
    await undo()
    toast.add({ title: 'The drafts are back as they were', icon: 'i-lucide-undo-2' })
  })

// The newest until one's chosen, and none once the details are closed (null).
const open = ref<number | null>()
const release = computed(() =>
  open.value === null ? undefined : (published.releases.find((each) => each.number === open.value) ?? published.releases[0]),
)
const shownOf = (each: DescribedRelease) => releaseShown(each, { channels: published.channels, installed: installed.value })

const COLUMNS: DataTableColumn[] = [
  { key: 'number', label: 'Release' },
  { key: 'changes', label: 'Changed' },
  { key: 'build', label: 'App' },
  { key: 'publishedAt', label: 'Published' },
  { key: 'menu', label: '', width: '1px' },
]

// Only what the person's role in the library lets them do.
const menuOf = (each: DescribedRelease): BaseMenuItem[][] => {
  const shown = shownOf(each)
  const channels = [
    { label: 'Make it live', icon: 'i-lucide-radio', disabled: shown.live || !!doing.value, onSelect: () => void toChannel(each.number, 'live') },
    {
      label: 'Put it on Preview',
      icon: 'i-lucide-eye',
      disabled: shown.preview || !!doing.value,
      onSelect: () => void toChannel(each.number, 'preview'),
    },
  ]
  const restoring = [
    { label: 'Restore to the drafts', icon: 'i-lucide-archive-restore', disabled: !!doing.value, onSelect: () => void toDrafts(each.number) },
  ]
  return [
    [
      ...(host.access.canCall(`POST ${RELEASES_PATHS.channel}`, props.library) ? channels : []),
      { label: 'Show details', icon: 'i-lucide-panel-right', onSelect: () => (open.value = each.number) },
    ],
    ...(host.access.canCall(`POST ${RELEASES_PATHS.restore}`, props.library) ? [restoring] : []),
  ]
}
</script>

<template>
  <BaseEmpty
    v-if="!published.releases.length"
    variant="none"
    size="sm"
    icon="i-lucide-package"
    title="Nothing published yet"
    description="Publish from the editor: the drafts become a release on Preview, which you can then make live."
  />
  <div v-else class="release-list" :data-open="release ? '' : undefined">
    <DataTable
      :items="published.releases"
      :columns="COLUMNS"
      row-key="number"
      :row-label="(row) => `Release ${row.number}`"
      caption="Releases, newest first"
      clickable
      @select="(row) => (open = release?.number === row.number ? null : row.number)"
    >
      <template #cell-number="{ row }">
        <span class="release-list-release">
          Release {{ row.number }}
          <BaseBadge v-if="shownOf(row).live" label="Live" color="success" variant="soft" size="sm" />
          <BaseBadge v-if="shownOf(row).preview" label="Preview" color="primary" variant="soft" size="sm" />
        </span>
        <span class="release-list-note">{{ row.note || 'No note' }}</span>
      </template>
      <template #cell-changes="{ row }">
        <span class="release-list-changes">
          <BaseBadge
            v-for="change in shownOf(row).changes.slice(0, 3)"
            :key="change.kind + change.id"
            :label="change.id"
            color="neutral"
            variant="subtle"
            size="sm"
          />
          <span v-if="shownOf(row).changes.length > 3">+{{ shownOf(row).changes.length - 3 }}</span>
          <span v-if="!row.changes">First</span>
          <span v-else-if="!shownOf(row).changes.length">Nothing</span>
        </span>
      </template>
      <template #cell-build="{ row }">
        <BaseBadge
          v-if="shownOf(row).app"
          :label="shownOf(row).app!.made"
          :icon="shownOf(row).app!.other ? 'i-lucide-triangle-alert' : undefined"
          :color="shownOf(row).app!.other ? 'warning' : 'neutral'"
          variant="outline"
          size="sm"
          :title="
            shownOf(row).app!.other
              ? `Made for ${shownOf(row).app!.made}; ${shownOf(row).app!.installed} is installed now, so making it live checks it again`
              : `Made for the version installed now`
          "
        />
        <span v-else>—</span>
      </template>
      <template #cell-publishedAt="{ row }">
        <span class="release-list-when">{{ formatWhen(row.publishedAt) }}</span>
      </template>
      <template #cell-menu="{ row }">
        <BaseDropdownMenu :items="menuOf(row)" :content="{ align: 'end' }">
          <BaseButton
            icon="i-lucide-ellipsis"
            size="xs"
            color="neutral"
            variant="ghost"
            :loading="!!doing && doing.endsWith(`:${row.number}`)"
            :aria-label="`Release ${row.number}`"
            @click.stop
          />
        </BaseDropdownMenu>
      </template>
    </DataTable>
    <ReleasePanel
      v-if="release"
      :key="release.number"
      :release="release"
      :shown="shownOf(release)"
      :doing="doing"
      :cant-restore="host.access.whyNotCall(`POST ${RELEASES_PATHS.restore}`, library)"
      :cant-deploy="host.access.whyNotCall(`POST ${RELEASES_PATHS.channel}`, library)"
      @close="open = null"
      @to-channel="(channel) => toChannel(release!.number, channel)"
      @restore="toDrafts(release!.number)"
    />
  </div>
</template>

<style scoped>
.release-list {
  display: grid;
  align-items: start;
  gap: 1rem;
}
.release-list-release {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-weight: 500;
}
.release-list-note {
  display: block;
  max-width: 24rem;
  overflow: hidden;
  font-size: 0.75rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--editor-text-muted);
}
.release-list-when {
  white-space: nowrap;
}
.release-list-changes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
}
@media (min-width: 64rem) {
  .release-list[data-open] {
    grid-template-columns: minmax(0, 1fr) 20rem;
  }
}
</style>
