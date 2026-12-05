import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A name for what’s pointed at or focused, and the keys that reach it, in ink: Reka UI’s tooltip.',
  props: {
    text: 'What it says.',
    kbds: "The keys that do the same, as `['meta', 'k']`.",
    content:
      'Where it sits against what it names: `side`, `align`, `sideOffset`, `collisionPadding`, and anything else Reka UI’s `TooltipContent` takes.',
    disabled: 'Shown never.',
    delayDuration: 'How long a pointer rests before it shows, in milliseconds.',
    ignoreNonKeyboardFocus: 'Shown by focus only when it came from the keyboard, not a click or a script.',
    reference: 'Something to place it against other than its trigger.',
    ui: 'Classes for its parts: `content` the tooltip, `text`, `kbds`.',
  },
  cssVariables: {
    '--base-tooltip-height': 'Its height.',
    '--base-tooltip-padding-inline': 'Its padding at the sides.',
    '--base-tooltip-radius': 'Its corners.',
    '--base-tooltip-font-size': 'Its text’s size.',
  },
  slots: { default: 'What it names: the element it’s for.', content: 'In place of its text and keys.' },
  howItWorks: [
    'Its trigger is its slot’s own element (`as-child`), so the button keeps its role and its name.',
    'Its keys show on a screen 64rem wide or more.',
    'Tooltips share a provider, so moving from one to the next shows it at once. `BaseApp` gives one; a tooltip outside any brings its own.',
  ],
  usage: `<script setup lang="ts">
import { BaseButton, BaseTooltip } from '@munsonlabs/pegboard'
</script>

<template>
  <BaseTooltip text="Undo" :kbds="['meta', 'z']">
    <BaseButton icon="i-lucide-undo-2" color="neutral" variant="ghost" aria-label="Undo" />
  </BaseTooltip>
</template>`,
}
