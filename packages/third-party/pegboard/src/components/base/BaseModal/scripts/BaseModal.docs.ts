import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A dialog over the page, focus kept inside it: Reka UI’s dialog, laid out as a head, a body and a footer.',
  props: {
    title: 'What it’s for, in its head; also its name to a screen reader.',
    description: 'A line under the title.',
    content: 'Anything Reka UI’s `DialogContent` takes, its events too (`onCloseAutoFocus`), and attributes (`aria-label`).',
    overlay: 'Dims the page behind it.',
    close: 'A × in its head.',
    dismissible: 'Closes on Escape or a click outside it. When it doesn’t, `close:prevent` says one was tried.',
    modal: 'Keeps the page behind it from being used.',
    portal: 'Drawn over everything, at the end of `BaseApp` (of the page, outside one).',
    ui: 'Classes for its parts: `overlay`, `content`, `header`, `wrapper` (its title and description), `title`, `description`, `close`, `body`, `footer`.',
  },
  cssVariables: {
    '--base-modal-width': 'How wide it is at most.',
    '--base-modal-radius': 'Its corners.',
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
    body: 'What it says or asks.',
    footer: 'Its buttons.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseModal } from '@munsonlabs/pegboard'

const open = ref(false)
</script>

<template>
  <BaseModal v-model:open="open" title="Publish the page" description="Readers see it at once.">
    <BaseButton label="Publish…" />
    <template #body>
      <p>Everything saved goes live.</p>
    </template>
    <template #footer>
      <BaseButton label="Cancel" color="neutral" variant="ghost" @click="open = false" />
      <BaseButton label="Publish" @click="open = false" />
    </template>
  </BaseModal>
</template>`,
}
