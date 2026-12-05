import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A floating surface opened by its trigger, placed against it: Reka UI’s popover.',
  props: {
    content:
      'Where it sits: `side` (below, unless said), `align`, `sideOffset`, `collisionPadding`; and anything else Reka UI’s `PopoverContent` takes, its events too (`onOpenAutoFocus`).',
    reference: 'Something to place it against instead of its trigger: an element, or a box (`{ getBoundingClientRect }`) at a point.',
    dismissible: 'Closes on Escape or a click outside it. When it doesn’t, `close:prevent` says one was tried.',
    modal: 'Keeps the focus inside it, and the page behind it from being used, while it’s open.',
    portal: 'Drawn over everything, at the end of `BaseApp` (of the page, outside one); or where it is.',
    ui: 'A class for its `content`.',
  },
  cssVariables: {
    '--base-popover-min-width': 'How wide it is at least.',
    '--base-popover-radius': 'Its corners.',
  },
  models: { open: 'Whether it’s open.' },
  events: { 'close:prevent': 'Escape or a click outside, while it isn’t `dismissible`.' },
  slots: {
    default: 'Its trigger: the element that opens it.',
    content: 'What’s in it; `close` closes it.',
    anchor: 'What it’s placed against, when that isn’t the trigger.',
  },
  usage: `<script setup lang="ts">
import { BaseButton, BasePopover } from '@munsonlabs/pegboard'
</script>

<template>
  <BasePopover :content="{ side: 'bottom', align: 'start' }">
    <BaseButton label="Details" color="neutral" variant="outline" />
    <template #content>
      <p style="padding: 0.75rem">Placed against its button.</p>
    </template>
  </BasePopover>
</template>`,
}
