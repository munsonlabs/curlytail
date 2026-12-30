import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A panel that slides in at an edge of the page, focus kept inside it: Reka UI’s dialog, laid out as `BaseModal` is, a head, a body and a footer.',
  props: {
    title: 'What it’s for, in its head; also its name to a screen reader.',
    description: 'A line under the title.',
    side: 'The edge it’s at: `top`, `bottom`, or `start` and `end` as the line of text runs, the left and right left to right, the other way round right to left.',
    inset: 'Held off the edges of the page, its corners rounded.',
    transition: 'Slides in and out, and its overlay fades; `false` for neither, an app’s own animation on `ui`’s classes instead.',
    content: 'Anything Reka UI’s `DialogContent` takes, its events too (`onInteractOutside`), and attributes (`aria-label`).',
    overlay: 'Dims the page behind it.',
    close: 'A × in its head.',
    dismissible: 'Closes on Escape or a click outside it. When it doesn’t, `close:prevent` says one was tried.',
    to: 'Where it opens, in place of `BaseApp`’s portals: a side a panel’s pinned to (`usePins().target(side)`). What opens from it, a menu or a popover, opens there too.',
    modal: 'Keeps the page behind it from being used. One that isn’t sits beside the work.',
    portal: 'Drawn over everything, at the end of `BaseApp` (of the page, outside one).',
    ui: 'Classes for its parts: `overlay`, `content`, `container`, `header`, `wrapper` (its title and description), `title`, `description`, `actions`, `close`, `body`, `footer`.',
  },
  cssVariables: {
    '--base-slideover-width': 'How wide one at the start or end is at most, on a screen 40rem wide or more.',
    '--base-slideover-radius': 'The corners of an inset one.',
  },
  models: { open: 'Whether it’s open.' },
  events: { 'close:prevent': 'Escape or a click outside, while it isn’t `dismissible`.' },
  slots: {
    default: 'Its trigger: the element that opens it.',
    content: 'Everything inside it, in place of its head, body and footer; `close` closes it.',
    header: 'In place of its head.',
    title: 'In place of its title.',
    description: 'In place of its description.',
    actions: 'Beside the ×, in its head.',
    body: 'What it says or holds.',
    footer: 'Its buttons.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseSlideover } from '@curlytail/pegboard'

const open = ref(false)
</script>

<template>
  <BaseSlideover v-model:open="open" title="History" description="Every version, newest first." side="end">
    <BaseButton label="History" color="neutral" variant="outline" />
    <template #body>
      <p>Version 3, published today.</p>
    </template>
  </BaseSlideover>
</template>`,
}
