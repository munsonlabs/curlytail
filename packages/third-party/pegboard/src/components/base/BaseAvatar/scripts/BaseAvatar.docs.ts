import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'Someone, or something, as a round picture: their image, or their initials, or an icon, from Reka UI’s avatar.',
  props: {
    src: 'The picture’s address. Until it loads, or if it doesn’t, the initials or the icon show.',
    alt: 'Who it is: what a screen reader says, and where the initials come from. Without it, it’s hidden from one, as a picture beside a name is.',
    text: 'What it says instead of the initials (`AL`, `+3`).',
    icon: 'What it shows with no picture and no name.',
    size: 'How big, `xs` to `xl`: 24 to 40px, the controls’ heights.',
    ui: 'Classes for its parts: `root`, `image`, `fallback`, `icon`.',
  },
  cssVariables: {
    '--base-avatar-size': 'How big it is, whatever its `size`.',
    '--base-avatar-radius': 'Its corner: round, by default.',
    '--base-avatar-background': 'Behind the initials or the icon.',
    '--base-avatar-font-size': 'The initials’ size.',
  },
  howItWorks: [
    'Reka UI loads the picture and shows it once it has; a picture that fails shows the initials, from the first and last words of `alt`.',
    'Named by `alt` it’s an image a screen reader says; without, it’s left out, for a name beside it to say instead.',
  ],
  tryIt: 'One has a picture that fails: it falls back to its initials.',
  usage: `<script setup lang="ts">
import { BaseAvatar } from '@munsonlabs/pegboard'
</script>

<template>
  <BaseAvatar src="/ada.jpg" alt="Ada Lovelace" size="lg" />
</template>`,
}
