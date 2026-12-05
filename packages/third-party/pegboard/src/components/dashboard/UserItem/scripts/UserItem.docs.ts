import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'Someone, as a line: their avatar, their name and a line under it; given `items`, the button that opens their menu.',
  props: {
    name: 'Their name.',
    description: 'A line under it: an email, a role.',
    avatar: 'Their avatar’s props (`src`, `icon`, `text`); without `text`, the name’s initials.',
    size: 'How big, `sm` to `lg`.',
    collapsed:
      'The avatar alone, the name a tooltip. In a sidebar, it follows the sidebar’s fold; in a `DashboardNavbar`, it is, its menu opening under it.',
    items: 'A menu it opens: a dropdown menu’s items, in a sheet titled with their name on a phone.',
    ui: 'Classes for its parts: `root`, `avatar`, `text`, `name`, `description`, `trailing`.',
  },
  slots: {
    avatar: 'In place of the avatar.',
    name: 'In place of the name.',
    description: 'In place of the line under it.',
    trailing: 'At its end: the menu’s chevrons, by default.',
  },
  cssVariables: { '--user-item-radius': 'Its corner, as a button.' },
  usage: `<script setup lang="ts">
import { UserItem } from '@munsonlabs/pegboard'

const account = [[{ label: 'Profile', icon: 'i-lucide-user' }], [{ label: 'Sign out', icon: 'i-lucide-arrow-right' }]]
</script>

<template>
  <UserItem name="Ada Lovelace" description="ada@acme.test" :items="account" />
</template>`,
}
