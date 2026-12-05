import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A website’s icon, its favicon, beside its name or address: an icon in its place when there’s no site, or once its own fails to load. Decorative, as the words beside it say which site it is.',
  props: {
    url: 'The site: its address (`https://example.com/news`) or its host alone (`example.com`); its icon is `/favicon.ico` there.',
    src: 'The icon’s own address, when it isn’t the site’s `/favicon.ico` (one from its page’s `<link rel="icon">`). Wins over `url`.',
    icon: 'What’s drawn in its place: a globe unless this says otherwise.',
    ui: 'Classes for its parts: `root` the picture, or the icon in its place.',
  },
  cssVariables: { '--site-icon-size': 'Its width and height: the text’s size (`1em`) unless this says otherwise.' },
  howItWorks: ['A site whose icon fails is remembered until its address changes, so it doesn’t flicker back.'],
  usage: `<script setup lang="ts">
import { SiteIcon } from '@munsonlabs/pegboard'
</script>

<template>
  <SiteIcon url="https://vuejs.org" />
</template>`,
}
