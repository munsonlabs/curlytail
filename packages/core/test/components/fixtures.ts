import { vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

export const product = { title: 'Teapot', price: '£24', related: { id: 'cups' } }

export function shopKit() {
  const shop = { add: vi.fn(), open: vi.fn() }
  const kit = createKit({
    sources: [
      {
        id: 'product',
        fields: { title: { type: 'string' }, price: { type: 'string' }, related: { type: 'object', open: true } },
        setup: ({ data }) => data.value,
      },
      { id: 'shop', fields: { add: { type: 'action' }, open: { type: 'action' } }, setup: () => shop },
    ],
  })
  return { kit, shop }
}

// A heading, its kicker shown only when it's given one, and a Slot for what goes under it.
export const header: Definition = {
  version: 2,
  kind: 'component',
  id: 'section-header',
  props: { title: { type: 'string', default: 'Section' }, kicker: { type: 'string' } },
  root: {
    id: 'root',
    type: 'Stack',
    children: [
      { id: 'kicker', type: 'Text', if: 'props.kicker', bind: { text: 'props.kicker' } },
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'props.title' } },
      { id: 'content', type: 'Slot' },
    ],
  },
}

// A button that runs the action it's given, with what it's given.
export const actionButton: Definition = {
  version: 2,
  kind: 'component',
  id: 'action-button',
  props: { label: { type: 'string', default: 'Go' }, run: { type: 'action' }, target: { type: 'object' } },
  root: { id: 'button', type: 'Button', bind: { label: 'props.label' }, on: { click: { action: 'props.run', arg: 'props.target' } } },
}

export const card: Definition = {
  version: 2,
  id: 'card',
  match: ['title'],
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      {
        id: 'head',
        type: 'section-header',
        props: { kicker: 'DefinitionOf' },
        bind: { title: 'product.title' },
        children: [{ id: 'price', type: 'Text', bind: { text: 'product.price' } }],
      },
      { id: 'buy', type: 'action-button', props: { label: 'Buy' }, bind: { run: 'shop.add', target: 'product.related' } },
    ],
  },
}

// A card with its media and body in slots, media first when a use asks, side by side when it's wide.
export const mediaCard: Definition = {
  version: 2,
  kind: 'component',
  id: 'media-card',
  props: { mediaFirst: { type: 'boolean', default: false } },
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'body', type: 'Stack', children: [{ id: 'body-slot', type: 'Slot', props: { name: 'body' } }] },
      { id: 'media', type: 'Stack', children: [{ id: 'media-slot', type: 'Slot', props: { name: 'media' } }] },
    ],
  },
  variants: [
    { id: 'media-first', when: { if: 'props.mediaFirst' }, overrides: { card: { order: ['media', 'body'] } } },
    { id: 'wide', when: { minWidth: 460 }, overrides: { card: { props: { direction: 'row' } } } },
  ],
}

export const usingMediaCard = (props: Record<string, unknown> = {}): Definition => ({
  version: 2,
  id: 'story',
  root: {
    id: 'use',
    type: 'media-card',
    props,
    children: [
      { id: 'title', type: 'Text', slot: 'body', props: { text: 'Title' } },
      { id: 'picture', type: 'Text', slot: 'media', props: { text: 'Picture' } },
    ],
  },
})
