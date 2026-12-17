import { computed } from 'vue'
import { coreAt } from '../solutions.js'
import { demoStories } from './demoKit.js'
import { storyBlocks } from './c04Kit.js'

/**
 * Chapter 5's demo: a kit made with milestone 5's own `createKit`, three widgets that each `match` a kind of item, and
 * items of every kind, one of which no widget takes.
 */

const storySource = {
  id: 'story',
  fields: {
    title: { type: 'string' },
    summary: { type: 'string' },
    section: { type: 'string' },
    image: { type: 'string' },
    quote: { type: 'string' },
    by: { type: 'string' },
    isAnalysis: { type: 'boolean' },
  },
  setup: ({ data }) => ({
    title: computed(() => data.value?.title),
    summary: computed(() => data.value?.summary),
    section: computed(() => data.value?.section),
    image: computed(() => data.value?.image),
    quote: computed(() => data.value?.quote),
    by: computed(() => data.value?.by),
    isAnalysis: computed(() => data.value?.type === 'analysis'),
  }),
}

export const matchKit = coreAt(5).createKit({ id: 'match', sources: [storySource], blocks: storyBlocks })

const breakingCard = {
  id: 'breaking-card',
  match: [
    { path: 'type', op: 'equals', value: 'article' },
    { path: 'tags', op: 'includes', value: 'breaking' },
  ],
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '8px' },
    children: [
      { id: 'flag', type: 'Sticker', props: { label: 'Breaking', tone: 'alert' } },
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
    ],
  },
}

const quoteCard = {
  id: 'quote-card',
  match: [{ path: 'type', op: 'equals', value: 'quote' }],
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '6px' },
    children: [
      { id: 'quote', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.quote' } },
      { id: 'by', type: 'Text', props: { variant: 'caption' }, bind: { text: 'story.by' } },
    ],
  },
}

const storyCard = {
  id: 'story-card',
  match: [{ path: 'type', op: 'in', value: ['article', 'analysis'] }],
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '10px' },
    children: [
      { id: 'image', type: 'Image', if: 'story.image', bind: { src: 'story.image', alt: 'story.title' } },
      { id: 'section', type: 'Sticker', if: '!story.isAnalysis', bind: { label: 'story.section' } },
      { id: 'analysis', type: 'Sticker', if: 'story.isAnalysis', props: { label: 'Analysis', tone: 'calm' } },
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
    ],
  },
}

/** The library's widgets, in the order they're tried: the narrowest first. */
export const matchWidgets = [breakingCard, quoteCard, storyCard]

/** Items of each kind, as an app's feed hands them over. */
export const matchItems = [
  { label: 'An article', item: { type: 'article', tags: ['travel'], ...demoStories[1] } },
  { label: 'Breaking news', item: { type: 'article', tags: ['breaking', 'transport'], ...demoStories[0] } },
  {
    label: 'Analysis, no picture',
    item: {
      type: 'analysis',
      tags: ['food'],
      title: 'Why old tomatoes taste better',
      summary: 'What breeding for shelf life took away.',
      section: 'Food',
    },
  },
  { label: 'A quote', item: { type: 'quote', quote: '“We were one signature from a deal.”', by: 'The union’s negotiator' } },
  { label: 'A video', item: { type: 'video', title: 'Inside the night train', duration: 94 } },
]
