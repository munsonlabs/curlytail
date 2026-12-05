import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "What went wrong saving, over an editor that saves as it changes (`useSynced`'s `conflict` and `saveError`): someone else saved since it was opened, so nothing here is saved any more and the page should be reloaded to carry on from theirs; or a save failed, which the next change tries again. `what` names what was being edited.",
  props: {
    conflict: 'Someone else saved since it was opened: it says so and offers a reload.',
    error: 'Why a save failed, shown until the next change tries again.',
    what: 'Names what was being edited, in what it says about a conflict: the `saveProblemWhat` label unless said.',
    ui: 'Classes for its parts: `root` the bar, `icon` its icon, `text` what it says, `reload` its button.',
  },
  usage: `<script setup lang="ts">
import { SaveProblem } from '@munsonlabs/pegboard'
</script>

<template>
  <SaveProblem error="The network went away." what="this page" />
</template>`,
}
