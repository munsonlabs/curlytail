import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A part of a page with a heading: its title and a line under it, quiet buttons at its end, its body, and a footer. A dashboard’s cards, not a bar floating over a canvas (that’s `EditorSurface`).',
  props: {
    title: 'Its heading, an `<h2>`.',
    description: 'A line under its title, saying more.',
    icon: 'An icon in a tile before its title and description, as a settings page’s cards have.',
    color: 'Its icon tile’s colour: `neutral`, the field grey, unless this says otherwise; any base colour, or `ai` for the AI’s teal.',
    selected: 'Marks it as the one picked (an open variant, a chosen option): a blue edge, faintly blue behind.',
    as: 'The element it is: a `section` unless this says otherwise (`article`, `div`).',
    variant:
      '`outline`: the surface, with a hairline round it. `subtle`: a step off the surface, no line. `raised`: the surface lifted off the stage by a shadow, roomier, as a settings page’s cards are. `plain`: neither, its parts laid out alone. Unset, it’s what’s round it gives (`subtle` in a floating or inset dashboard’s panel, `provideCardVariant`), else `outline`.',
    ui: 'Classes for its parts: `root`, `header`, `icon` (the tile) and `leadingIcon` (the icon in it), `wrapper` (round its words), `title`, `description`, `actions`, `body`, `footer`.',
  },
  slots: {
    default: 'Its body.',
    title: 'In place of its title.',
    description: 'In place of its description.',
    actions: 'Buttons at the end of its header: a menu, a link to more.',
    footer: 'Under its body, over a line: when it was updated, a link.',
  },
  cssVariables: {
    '--card-padding': 'The space inside it.',
    '--card-radius': 'Its corners.',
    '--card-icon-size': 'Its icon tile’s width and height.',
    '--card-icon-radius': 'Its icon tile’s corners.',
    '--card-leading-icon-size': 'The icon in its tile.',
    '--card-background': 'Behind it, and behind a table’s rows in it.',
    '--card-hover-background': 'Behind a table’s row in it, hovered.',
  },
  howItWorks: [
    'A `DataTable` in it draws no frame of its own unless it’s given a `variant`: the card is its frame.',
    'In a `subtle` one, what’s filled with the field grey (an avatar, a soft badge) is the surface instead, so it doesn’t vanish into the card.',
  ],
  usage: `<script setup lang="ts">
import { BaseButton, Card } from '@munsonlabs/pegboard'
</script>

<template>
  <Card icon="i-lucide-users" title="Readers" description="The last seven days" variant="raised">
    <template #actions>
      <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" size="xs" aria-label="More" />
    </template>
    <p>12,480</p>
  </Card>
</template>`,
}
