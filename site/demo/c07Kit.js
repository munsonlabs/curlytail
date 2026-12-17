import { computed } from 'vue'
import { coreAt } from '../solutions.js'
import { demoKit, demoStories } from './demoKit.js'

/**
 * Chapter 7's kit, made with milestone 7's own `createKit`: a `briefing` source with a title and a list of stories,
 * each item's fields declared, and the demo's Sticker block beside the built-in ones.
 */
const { createKit, defineSource } = coreAt(7)

const briefingSource = defineSource({
  id: 'briefing',
  fields: {
    title: { type: 'string' },
    stories: {
      type: 'list',
      item: { type: 'object', fields: { title: { type: 'string' }, summary: { type: 'string' }, section: { type: 'string' }, ago: { type: 'string' } } },
    },
  },
  setup: ({ data }) => ({
    title: computed(() => data.value?.title),
    stories: computed(() => data.value?.stories ?? []),
  }),
})

export const c07Kit = createKit({ id: 'c07', sources: [briefingSource], blocks: [demoKit.blocks.Sticker] })

// The stories without their pictures, so the data you edit stays short.
export const c07Briefing = {
  title: 'Your morning briefing',
  stories: demoStories.map(({ image: _image, ...story }) => story),
}

export const c07List = {
  id: 'briefing',
  root: {
    id: 'page',
    type: 'Stack',
    props: { gap: '12px' },
    children: [
      { id: 'heading', type: 'Text', props: { variant: 'title' }, bind: { text: 'briefing.title' } },
      {
        id: 'stories',
        type: 'Repeat',
        props: { gap: '10px' },
        bind: { items: 'briefing.stories' },
        children: [
          {
            id: 'card',
            type: 'Card',
            children: [
              { id: 'number', type: 'Text', slot: 'header', props: { variant: 'caption' }, bind: { text: 'repeat.number' } },
              { id: 'section', type: 'Sticker', slot: 'header', bind: { label: 'item.section' } },
              { id: 'title', type: 'Text', bind: { text: 'item.title' } },
              { id: 'ago', type: 'Text', slot: 'footer', props: { variant: 'caption' }, bind: { text: 'item.ago' } },
              { id: 'end', type: 'Text', slot: 'footer', if: 'repeat.last', props: { variant: 'caption', text: 'All caught up' } },
            ],
          },
        ],
      },
    ],
  },
}
