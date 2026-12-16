import { computed } from 'vue'
import { createKit, defineBlock } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

const Plain = { render: () => null }

export const kit = createKit({
  sources: [
    {
      id: 'story',
      fields: {
        headline: { type: 'string' },
        image: { type: 'string' },
        tags: { type: 'list' },
        stories: { type: 'list' },
        saved: { type: 'boolean' },
        related: { type: 'list', item: { type: 'object', fields: { headline: { type: 'string' } } } },
      },
      setup: ({ data }) => ({ headline: computed(() => (data.value as { headline?: string }).headline) }),
    },
    { id: 'advert', fields: { unit: { type: 'string' } }, setup: () => ({}) },
  ],
  blocks: [
    defineBlock({
      type: 'Advert',
      props: {
        unit: { type: 'string', default: '', accepts: ['string'] },
        size: { type: 'string', default: '', accepts: ['string'] },
        saved: { type: 'boolean', default: false, accepts: ['boolean'] },
      },
      component: Plain,
    }),
    defineBlock({ type: 'Rail', container: true, slots: { default: { accepts: ['Button'], max: 2 } }, props: {}, component: Plain }),
  ],
})

export const widget = (): Definition => ({
  version: 2,
  id: 'card',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'title', type: 'Text', props: { text: 'Hello', variant: 'title' }, style: { color: 'red' } },
      { id: 'summary', type: 'Text' },
      {
        id: 'box',
        type: 'Card',
        children: [
          { id: 'kicker', type: 'Text', slot: 'header' },
          { id: 'body', type: 'Text' },
          { id: 'byline', type: 'Text', slot: 'footer' },
          { id: 'more', type: 'Text' },
        ],
      },
      { id: 'list', type: 'Repeat', bind: { items: 'story.related' }, children: [] },
      { id: 'rail', type: 'Rail', children: [{ id: 'save', type: 'Button' }] },
    ],
  },
  variants: [{ id: 'compact' }],
})

const ids = (node: Definition['root']): string[] => [node.id, ...(node.children ?? []).flatMap(ids)]

export const order = (definition: Definition) => ids(definition.root).join(',')

export const childIds = (definition: Definition, id = definition.root.id) => {
  const find = (node: Definition['root']): Definition['root'] | undefined => (node.id === id ? node : node.children?.map(find).find(Boolean))
  return (find(definition.root)?.children ?? []).map((child) => child.id)
}
