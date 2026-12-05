import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A button: a label and its icons, in a colour and a variant, at a size. With `to` or `href` it’s a link drawn as a button.',
  props: {
    label: 'What it says.',
    icon: 'Its icon, before the label.',
    trailingIcon: 'An icon after the label.',
    color: '`neutral` for ink and greys; the rest are their token’s colour.',
    variant: 'How much it stands out: `solid` most, `link` least.',
    size: 'How big it is.',
    square: 'As wide as it’s tall, for an icon alone (which is square anyway).',
    block: 'As wide as where it is.',
    loading: 'A `BaseSpinner` in place of its icon, and nothing to click until it’s done.',
    disabled: 'Can’t be clicked.',
    type: 'What it does in a form.',
    to: "Where it goes, as a link: an address, or a route the app’s vue-router resolves (`{ name: 'settings' }`).",
    href: 'An address it goes to, as `to` does.',
    target: 'Where the link opens (`_blank` for a new tab).',
    ui: 'Classes for its parts: `base` the button, `label`, `leadingIcon`, `trailingIcon`.',
  },
  cssVariables: {
    '--base-button-height': 'Its height; otherwise its line and its padding’s.',
    '--base-button-padding-block': 'Its padding above and below.',
    '--base-button-padding-inline': 'Its padding at the sides.',
    '--base-button-gap': 'The gap between its icons and its label.',
    '--base-button-font-size': 'Its label’s size.',
    '--base-button-radius': 'Its corners.',
    '--base-button-icon-size': 'Its icons’ size.',
    '--base-button-trailing-icon-size': 'Its trailing icon’s size, when it’s not its icons’.',
    '--base-button-icon-alone-size': 'The width and height of one that’s an icon alone (no label, no trailing icon).',
    '--base-button-icon-alone-padding': 'The padding of one that’s an icon alone.',
    '--base-button-icon-alone-radius': 'The corners of one that’s an icon alone.',
    '--base-button-icon-alone-icon-size': 'The icon of one that’s an icon alone.',
    '--base-button-icon-alone-color': 'The colour of an icon alone, whatever its colour and variant, until it’s hovered: pressed or open too.',
    '--base-button-icon-alone-hover-color': 'The colour of an icon alone, whatever its colour and variant, while it’s hovered.',
    '--base-button-quiet-color':
      'The colour of a neutral icon alone (but a solid one), hovered, pressed or open too, unless the two above say otherwise.',
    '--base-button-content-gap': 'The gap in one with content of its own: a span given to one of its slots.',
    '--base-button-content-padding-inline': 'The padding at the sides of one with content of its own.',
    '--base-button-soft-background': 'A `soft` one’s background.',
    '--base-button-soft-hover-background': 'A `soft` one’s background while it’s hovered.',
  },
  slots: {
    leading: 'In place of its icon.',
    default: 'In place of its label.',
    trailing: 'In place of its trailing icon (a key to press, say).',
  },
  howItWorks: [
    'A link to a route on this site goes through the app’s vue-router, as `RouterLink` does; another site’s address, or one opened in another tab, is a plain link with `rel="noopener noreferrer"`.',
  ],
  usage: `<script setup lang="ts">
import { BaseButton } from '@munsonlabs/pegboard'

const save = () => console.log('Saved')
</script>

<template>
  <BaseButton label="Save" icon="i-lucide-check" color="primary" @click="save" />
  <BaseButton icon="i-lucide-x" color="neutral" variant="ghost" aria-label="Close" />
</template>`,
}
