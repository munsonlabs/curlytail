import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A trail of big prints walking behind what it’s in, faint, so it stands off the page: an app’s own mark, scattered round it at different sizes and turns, pressed in one after another while something’s under way.',
  props: {
    mark: 'What each print is: a component drawing in `currentColor`, an app’s own mark.',
    walking: 'Whether something’s under way: the prints press in one after another, unless motion is reduced.',
    steps:
      'Where the prints are, `{ x, y, size, turn }` each: `x` and `y` a share of the trail’s width and height from its corner (`0.5` its middle; below 0 or past 1, outside it), `size` in pixels and `turn` in degrees. Six round it, three at each side, unless this says otherwise.',
    ui: 'Classes for its parts: `root`, `print`.',
  },
  cssVariables: {
    '--mark-trail-inset': 'How far past what it’s in the trail reaches: 3rem above and below, 7rem at the sides.',
    '--mark-trail-opacity': 'How faint a print is: 0.05.',
  },
  howItWorks: [
    'It sits behind its parent’s content (`z-index: -1`): give the parent `position: relative` and `isolation: isolate`, so the prints are over the page and under the content.',
    'Hidden from a screen reader and the pointer: it’s only a look.',
    'Each print is placed by a percentage of the trail’s box, so the walk goes round whatever it’s behind, wide or narrow, short or tall.',
  ],
  usage: `<script setup lang="ts">
import { h } from 'vue'
import { MarkTrail, PromptField } from '@curlytail/pegboard'

// The app's mark, drawn in currentColor.
const Mark = () => h('svg', { viewBox: '0 0 24 24', fill: 'currentColor' }, [h('ellipse', { cx: 12, cy: 16, rx: 5, ry: 4 })])
</script>

<template>
  <div style="position: relative; isolation: isolate">
    <MarkTrail :mark="Mark" />
    <PromptField label="What to make" />
  </div>
</template>`,
}
