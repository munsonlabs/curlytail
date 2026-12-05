import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A line over the top of the canvas, centred, saying what an edit goes to now (`Editing Compact: changes go to its overrides.`), with buttons to change it in `#actions`. `neutral` is quiet, on the bar's own surface; `warning` is amber, for edits going somewhere other than usual. An `icon` and a `label` can lead it (`Following:`). It's a status, read out as it changes; on a phone, it wraps rather than running off the screen.",
  props: {
    tone: "How it's drawn: `neutral`, quiet, or `warning`, amber.",
    icon: 'An icon before the label.',
    label: 'A word or two leading it, with the icon (`Following:`).',
    ui: 'Classes for its parts: `root` the line, `label` its icon and label, `icon` the icon.',
  },
  slots: { default: 'What it says.', actions: 'Buttons after it, to change where edits go.' },
  tryIt: 'Edit Compact to turn the hint amber, Back to base, then Follow.',
  usage: `<script setup lang="ts">
import { BaseButton, CanvasHint } from '@munsonlabs/pegboard'
</script>

<template>
  <CanvasHint tone="warning">
    <span>Editing <strong>Compact</strong>: changes go to its overrides.</span>
    <template #actions>
      <BaseButton label="Back to base" size="sm" color="warning" variant="soft" />
    </template>
  </CanvasHint>
</template>`,
}
