import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Problems, as an editor lists them: `items` of `{ severity, message, target? }`, each with its severity's icon (`error` or `warning`), what it's on (`target`, as code), and what's wrong. A row with a target can be picked (`pick`, with the issue), to show where it is. With none, `none` says so.",
  props: {
    items: 'The problems, each `{ severity, message, target? }`, its severity `error` or `warning`.',
    none: 'What it says when there are no problems: the `issueListNone` label unless said.',
    ui: 'Classes for its parts: `root` the list, `item` each problem, `itemIcon` its icon, `itemTarget` what it’s on, `none` what it says with none, `noneIcon` its tick.',
  },
  howItWorks: [
    'A plain list: each issue’s severity picks its icon and colour.',
    'An issue with a `target` is drawn as a button that emits `pick`. One without is plain text, since there’s nowhere to go.',
  ],
  tryIt: 'Pick an issue, or fix them all.',
  usage: `<script setup lang="ts">
import { IssueList, type Issue } from '@munsonlabs/pegboard'

const issues: Issue[] = [
  { severity: 'error', message: 'Needs a title.', target: '#headline' },
  { severity: 'warning', message: 'An empty list draws nothing.' },
]
const show = (issue: Issue) => console.log('Showing', issue.target)
</script>

<template>
  <IssueList :items="issues" none="No problems." @pick="show" />
</template>`,
}
