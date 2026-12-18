import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'How the top of a page comes in as it opens: its mark popping in, springing from small and turned, then its title and line rising into place, one after another. For a reader who’s asked for less motion, it’s simply there.',
  props: {
    motion: '`pop`, a mark springing in (0.6s); `rise`, words coming up as they fade in (0.5s).',
    delay: 'How long it waits first, in ms: none for `pop`, 200 for `rise`, so a title follows its mark; a line after it waits a little longer.',
    as: 'The element it is: a `div` unless this says otherwise (`h1`, `p`).',
    ui: 'Classes for its parts: `root`.',
  },
  usage: `<script setup lang="ts">
import { Entrance } from '@curlytail/pegboard'
</script>

<template>
  <Entrance motion="pop"><img src="/mark.svg" alt="" width="44" height="44" /></Entrance>
  <Entrance as="h1">Morning</Entrance>
  <Entrance as="p" :delay="300">Pick up where you left off.</Entrance>
</template>`,
}
