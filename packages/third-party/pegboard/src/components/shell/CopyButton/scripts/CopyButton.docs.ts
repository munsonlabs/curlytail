import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A button that copies `text` (or what a function of it gives, when it's clicked) and says so in place: its label turns to `copiedLabel` and its icon to a check for `wait` ms, no toast. `iconOnly` draws just the icon, `label` then naming it for a screen reader. A copy the browser won't make is said with a toast. Anything else is the button's own (`size`, `variant`, `color`).",
  props: {
    text: "What it copies, or a function giving it when it's clicked.",
    label: "What the button says, or names it when it's only an icon: the `copy` label unless said.",
    copiedLabel: "What it says once it's copied: the `copied` label unless said.",
    icon: "The button's icon before it's copied.",
    iconOnly: 'Draws only the icon, `label` naming it.',
    wait: "How long it says it's copied, in milliseconds.",
  },
  howItWorks: [
    '`useCopy` uses `navigator.clipboard.writeText` and says how it went with a toast. If the browser refuses, it toasts the reason and answers false.',
    '`download` puts the text in a `Blob`, makes an address for it (`URL.createObjectURL`), clicks a link to it with a `download` name, then lets the address go.',
  ],
  tryIt: 'Copy the JSON, or download it as a file.',
  usage: `<script setup lang="ts">
import { CopyButton } from '@munsonlabs/pegboard'

const json = JSON.stringify({ id: 'card' }, null, 2)
</script>

<template>
  <CopyButton :text="json" />
</template>`,
}
