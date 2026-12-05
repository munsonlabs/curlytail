import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Saved versions to look back over, newest first: each by its label or when it was saved, the current one marked. Picking one (`v-model:picked`, its id) opens it beside the list, for what the `picked` slot shows of it (what restoring it would change, a diff), and Restore emits `restore(version)`. The saved counterpart of `UndoHistory`: the arrows, Home and End move along the list, Enter picks.',
  props: {
    versions: 'The versions, newest first: `{ id, at, updatedAt?, label?, author?, detail? }`, `at` when it was saved.',
    current: 'The id of the version to mark with `current-label`: the one things are at now, or the one live.',
    currentLabel: 'What marks the current version; the `versionHistoryCurrent` label otherwise.',
    variant:
      "`card`: rows in a card, the picked one in another beside it (a page's). `plain`: a narrow column of rows, the picked one taking the rest (a slideover's).",
    restoreLabel: 'What the Restore button says; the `versionHistoryRestore` label otherwise.',
    restoring: 'Shows Restore busy, while the restore is made.',
    restoreDisabled:
      "Stops the picked version being restored: it's the same as now, or what it would change isn't known yet. The current one is restorable unless this says so.",
    loading: 'Says nothing of an empty list while the versions are fetched.',
    emptyTitle: 'What an empty list says; the `versionHistoryEmpty` label otherwise.',
    emptyDescription: 'What an empty list says under its title.',
    label: 'What the list is called, for a screen reader; the `versionHistory` label otherwise.',
    ui: 'Classes for its parts: `root` (its `data-variant`), `body`, `list`, `item`, `row` (each version’s button, `data-picked` when picked), `title`, `name`, `byline`, `current`, `picked` (beside the list), `pickedTitle`, `pickedBody`, `pickedActions`.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { VersionHistory, type SavedVersion } from '@curlytail/pegboard'

const versions = ref<SavedVersion[]>([
  { id: 2, at: Date.now() - 600_000, label: 'Version 2', author: 'Ada' },
  { id: 1, at: Date.now() - 86_400_000, label: 'Version 1', author: 'Grace' },
])
const picked = ref<string | number>()
const restore = (version: SavedVersion) => console.log('Restoring', version.id)
</script>

<template>
  <VersionHistory v-model:picked="picked" :versions="versions" :current="2" @restore="restore" />
</template>`,
}
