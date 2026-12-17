import { computed } from 'vue'
import { coreAt } from '../solutions.js'
import { demoStories } from './demoKit.js'
import { storyBlocks } from './c04Kit.js'

/**
 * Chapter 6's demo: a kit made with milestone 6's own `createKit`, and one story card with three variants: one for
 * breaking news, by its data, and two by the width the card is drawn at.
 */

const storySource = {
  id: 'story',
  fields: {
    title: { type: 'string' },
    summary: { type: 'string' },
    section: { type: 'string' },
    image: { type: 'string' },
    ago: { type: 'string' },
    isBreaking: { type: 'boolean' },
  },
  setup: ({ data }) => ({
    title: computed(() => data.value?.title),
    summary: computed(() => data.value?.summary),
    section: computed(() => data.value?.section),
    image: computed(() => data.value?.image),
    ago: computed(() => data.value?.ago),
    isBreaking: computed(() => !!data.value?.breaking),
  }),
}

export const variantKit = coreAt(6).createKit({ id: 'variants', sources: [storySource], blocks: storyBlocks })

/** One story, as it is, and as breaking news. */
export const variantStory = { ...demoStories[1], breaking: false }

export const variantCard = {
  id: 'story-card',
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '12px' },
    children: [
      { id: 'image', type: 'Image', bind: { src: 'story.image', alt: 'story.title' } },
      {
        id: 'body',
        type: 'Stack',
        props: { gap: '6px' },
        children: [
          { id: 'section', type: 'Sticker', bind: { label: 'story.section' } },
          { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
          { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
          { id: 'ago', type: 'Text', props: { variant: 'caption' }, bind: { text: 'story.ago' } },
        ],
      },
    ],
  },
  variants: [
    {
      id: 'breaking',
      when: { if: 'story.isBreaking' },
      overrides: {
        card: { order: ['body', 'image'] },
        section: { props: { label: 'Breaking', tone: 'alert' }, bind: { label: null } },
        summary: { hidden: true },
      },
    },
    {
      id: 'narrow',
      when: { size: ['narrow'] },
      overrides: {
        image: { hidden: true },
        summary: { hidden: true },
      },
    },
    {
      id: 'wide',
      when: { size: ['wide'] },
      overrides: {
        card: { props: { direction: 'row', gap: '16px' } },
        image: { props: { shape: 'side' } },
      },
    },
  ],
}
