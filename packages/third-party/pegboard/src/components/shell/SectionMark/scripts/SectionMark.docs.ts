import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'Between two parts of a page: a small icon in a rounded square, centred, with hairlines fading out either side.',
  props: {
    icon: 'The icon in its rounded square.',
    ui: 'Classes for its parts: `root` the line across, `frame` the rounded square, `icon` the icon in it.',
  },
  usage: `<script setup lang="ts">
import { SectionMark } from '@munsonlabs/pegboard'
</script>

<template>
  <SectionMark icon="i-lucide-sparkles" />
</template>`,
}
