import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The AI’s mark: a sparkle, white on the AI’s teal, the only colour where it sits. Before what the AI made or says, a request’s heading, a menu item that asks it.',
  props: {
    icon: 'Its icon: the sparkle unless this says otherwise.',
    label: 'What a screen reader says for it, when no words beside it say it’s the AI’s; without one, it’s hidden from them.',
    ui: 'Classes for its parts: `root` the teal square, `icon` the icon in it.',
  },
  cssVariables: {
    '--ai-mark-size': 'Its width and height: 18px.',
    '--ai-mark-icon-size': 'The icon in it: 12px.',
    '--ai-mark-radius': 'Its corners.',
  },
  usage: `<script setup lang="ts">
import { AiMark } from '@munsonlabs/pegboard'
</script>

<template>
  <h3><AiMark /> Ask the AI</h3>
</template>`,
}
