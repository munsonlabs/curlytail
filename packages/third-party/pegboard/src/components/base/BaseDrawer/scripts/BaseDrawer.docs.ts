import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A sheet that slides in from an edge and is dragged away, settling at `snapPoints` when it has them: vaul-vue’s drawer, laid out as `BaseModal` is, a head, a body and a footer. For a panel at an edge that isn’t dragged, `BaseSlideover`.',
  props: {
    title: 'What it’s for, in its head; also its name to a screen reader.',
    description: 'A line under the title.',
    side: 'The edge it comes from: `top`, `bottom`, or `start` and `end` as the line of text runs, the left and right left to right, the other way round right to left.',
    transition: 'Its overlay fades in and out; `false` for neither, an app’s own animation on `ui`’s classes instead.',
    content: 'Anything vaul-vue’s `DrawerContent` takes, its events (`onInteractOutside`, `onAnimationend`) and its `style` too.',
    snapPoints: "Where it settles when let go: parts of the screen (`0.6`) or lengths (`'20rem'`).",
    overlay: 'Dims the page behind it.',
    handle: 'A grip to drag it by.',
    close: 'A × in its head.',
    dismissible: 'Closes on Escape, a click outside it, or a drag away. When it doesn’t, `close:prevent` says one was tried.',
    modal: 'Keeps the page behind it from being used. One that isn’t sits beside the work.',
    portal: 'Drawn over everything, at the end of `BaseApp` (of the page, outside one).',
    ui: 'Classes for its parts: `overlay`, `content`, `handle`, `container`, `header`, `wrapper` (its title and description), `title`, `description`, `actions`, `close`, `body`, `footer`.',
  },
  cssVariables: {
    '--base-drawer-radius': 'Its corners at its open edge.',
  },
  models: { open: 'Whether it’s open.', activeSnapPoint: 'Which of `snapPoints` it’s at.' },
  events: { 'close:prevent': 'Escape or a click outside, while it isn’t `dismissible`.' },
  slots: {
    default: 'Its trigger: the element that opens it.',
    content: 'Everything inside it but the handle; `close` closes it.',
    header: 'In place of its head.',
    title: 'In place of its title.',
    description: 'In place of its description.',
    actions: 'Beside the ×, in its head.',
    body: 'What it says or holds.',
    footer: 'Its buttons.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseDrawer } from '@munsonlabs/pegboard'

const open = ref(false)
</script>

<template>
  <BaseDrawer v-model:open="open" title="Share" description="Anyone with the link can see it." close>
    <BaseButton label="Share" color="neutral" variant="outline" />
    <template #body>
      <p>The link, to copy.</p>
    </template>
  </BaseDrawer>
</template>`,
}
