import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Markdown’s HTML as a page’s words: headings with their anchors, paragraphs, lists, tables scrolled sideways, links, inline code, block quotes and pictures, on pegboard’s tokens, light and dark.',
  props: {
    html: 'The HTML to draw; without it, what’s slotted in.',
    as: 'The element it is, a `div`.',
    ui: 'Classes for its parts: `root`.',
  },
  slots: {
    default: 'The words, when there’s no `html`: an app’s own HTML and parts (`ProseCode`, `ProseCallout`).',
  },
  cssVariables: {
    '--prose-font-size': 'Its words’ size, `0.9375rem`.',
    '--prose-gap': 'The space between its blocks, `1rem`.',
    '--prose-scroll-margin': 'The room kept above a heading jumped to, for a header that stays at the top.',
  },
  howItWorks: [
    'A heading’s anchor is a link inside it to itself (`<h2 id="setup"><a href="#setup">Setup</a></h2>`), which shows a # on hover.',
    'A click on a link to the site (an address starting `/`) goes through the app’s vue-router, when it has one, so the page changes without loading again.',
  ],
  usage: `<script setup lang="ts">
import { Prose } from '@curlytail/pegboard'
</script>

<template>
  <Prose html="<h2 id='setup'><a href='#setup'>Setup</a></h2><p>Install it, then <code>import</code> it.</p>" />
</template>`,
}
