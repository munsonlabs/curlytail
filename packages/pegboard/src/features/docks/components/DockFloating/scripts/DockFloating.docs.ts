import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A floating panel, beside an element (`anchor()`: what's selected, say): at the end of `around(element)` (the element by default; its card, a widget, so the panel never covers it), level with the element, or at its start when there's no room, kept clear of the open docks and on screen, and following it as the page scrolls, pans and zooms. With no anchor, it waits out of sight.",
  props: {
    docks: "`useDocks()`'s answer.",
    panel: "The panel it floats, one of `useDocks()`'s.",
    anchor: 'The element to float by, or nothing. Read every frame while there is one.',
    around: 'What to keep clear of, given the element: its card, say, so the panel never covers it.',
    gap: "The space kept between it and the element, the docks and the screen's edge, in px.",
    top: 'The highest it goes on the screen, in px: below a top bar, say.',
    bottom: 'How far above the screen’s foot it stops, in px: clear of a bar along it, say.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { DockFloating, DockGroup, useDocks } from '@curlytail/pegboard/docks'

const docks = useDocks({ panels: [{ id: 'inspector', label: 'Inspector', float: true, width: '16rem', open: true }] })
const selected = ref<Element | null>(null)
</script>

<template>
  <button type="button" @click="selected = $event.currentTarget as Element">A card</button>
  <DockFloating v-for="panel in docks.floatingOpen.value" :key="panel.id" :docks="docks" :panel="panel" :anchor="() => selected">
    <DockGroup :docks="docks" :group="{ active: panel, panels: [panel] }">
      <p>Beside the card you clicked.</p>
    </DockGroup>
  </DockFloating>
</template>`,
}
