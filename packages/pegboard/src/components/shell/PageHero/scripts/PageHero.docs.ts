import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The top of a page that opens on its name, centred: a mark popping in, its title large, a line under it rising after, and what goes below (a few pills, a box to ask in). While the page loads, its mark is a round skeleton in its place and nothing comes in, so nothing moves when the page arrives.',
  props: {
    title: 'Its title, large: an `h1`.',
    description: 'A line under the title, quieter.',
    still: 'Its title and line simply there rather than rising in after the mark: for a title that glides in from where it was.',
    glide: 'A name the title glides by from the page before (`glideName`), as a card’s name grows into it.',
    loading: 'Standing in while the page loads: its mark a round skeleton, nothing coming in, busy to a screen reader.',
    markless: 'Loading for a page that draws no mark: no skeleton holds room for one.',
    ui: 'Classes for its parts: `root`, `mark`, `title`, `description`, `below`.',
  },
  slots: {
    mark: 'Its mark, over the title, popping in: an app’s logo, an icon. It fills the mark’s width.',
    title: 'In place of its title’s words.',
    description: 'In place of its line.',
    below: 'Under it all, centred: pills, a box to ask in. With nothing in it, it takes no room.',
  },
  cssVariables: {
    '--page-hero-mark-size': 'How wide its mark is: 3rem.',
    '--page-hero-mark-gap': 'The room under its mark: 0.75rem.',
    '--page-hero-below-gap': 'The room over what’s below: 0.75rem.',
  },
  howItWorks: [
    'Its mark comes in by `Entrance` (`pop`), its title and line by `Entrance` (`rise`), the line a little after; for a reader who’s asked for less motion, all of it is simply there.',
    'Loading, it draws the same shapes at the same sizes as when the page is in, so a skeleton of it and the page after are one height.',
  ],
  usage: `<script setup lang="ts">
import { BaseBadge, BaseIcon, PageHero } from '@curlytail/pegboard'
</script>

<template>
  <PageHero title="Good morning" description="Pick up where you left off.">
    <template #mark><BaseIcon name="i-lucide-sun" /></template>
    <template #below><BaseBadge label="4 projects" color="neutral" variant="quiet" /></template>
  </PageHero>
</template>`,
}
