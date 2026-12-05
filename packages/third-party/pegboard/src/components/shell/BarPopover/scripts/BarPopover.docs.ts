import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A toolbar's button that opens a popover above it: `icon`, a `tip` on hover (and its `kbds`), and the popover's content in the default slot. `active` draws the button as changed (amber, as anything a variant or a draft changed is), and `dot` puts a dot on it, for something new inside; `v-model:open` to open it from elsewhere. On a phone, the button opens a sheet of the same content instead.",
  props: {
    icon: "The button's icon.",
    label: "Names the button for a screen reader, and is its tooltip when there's no `tip`.",
    tip: "What the tooltip says on hover; `label` when it's left out.",
    kbds: "The keys shown in the tooltip, as `['⌘', 'K']`.",
    active: 'Draws the button as changed, in amber, as anything a variant or a draft changed is.',
    side: 'Which side of the button the popover opens on: `top`, `bottom`, `left` or `right`.',
    dot: 'A dot on the button, for something new inside since it was last opened.',
    width: 'The widest the popover grows, as `24rem`.',
    ui: 'Classes for its parts: `button` the button, `content` around what the popover holds.',
  },
  howItWorks: [
    'Three base parts nested: a `BasePopover` around a `BaseTooltip` around a `BaseButton`.',
    'The popover opens above the bar (`side: top`, 10px off), so it never covers the canvas the bar sits over.',
    '`active` only changes how the button looks (amber and soft): the popover doesn’t know or care what changed.',
    'On a phone, a popover by a small button is hard to use: the button opens an `EditorSheet` of the same content instead, titled with its `label`.',
  ],
  tryIt: 'Open Variant and pick Breaking: the button turns amber.',
  usage: `<script setup lang="ts">
import { BarPopover, EditorPill } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorPill>
    <BarPopover icon="i-lucide-sliders-horizontal" label="Style" tip="The selected element’s style">
      <p>Its colours and spacing.</p>
    </BarPopover>
  </EditorPill>
</template>`,
}
