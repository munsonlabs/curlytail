import { computed, defineComponent, h } from 'vue'
import { createKit } from '@solutions/m12/packages/core/src/index.js'
import { demoStories } from './demoKit.js'

/**
 * Chapter 12's demo, made with milestone 12's solution: a kit with a story source and two blocks of its own (Image and
 * Sticker), two widgets to edit, and stories to draw them with.
 */

const Image = defineComponent({
  name: 'DemoImage',
  props: { src: { type: String, default: '' }, alt: { type: String, default: '' } },
  setup: (props) => () => (props.src ? h('img', { class: 'demo-image', src: props.src, alt: props.alt }) : null),
})

const Sticker = defineComponent({
  name: 'DemoSticker',
  props: { label: { type: String, default: '' }, tone: { type: String, default: 'accent' } },
  setup: (props) => () => (props.label ? h('span', { class: ['demo-badge', `demo-badge--${props.tone}`] }, props.label) : null),
})

const storySource = {
  id: 'story',
  fields: {
    title: { type: 'string' },
    summary: { type: 'string' },
    section: { type: 'string' },
    image: { type: 'string' },
    ago: { type: 'string' },
  },
  setup: ({ data }) => ({
    title: computed(() => data.value?.title),
    summary: computed(() => data.value?.summary),
    section: computed(() => data.value?.section),
    image: computed(() => data.value?.image),
    ago: computed(() => data.value?.ago),
  }),
}

export const studioKit = createKit({
  id: 'demo',
  sources: [storySource],
  blocks: [
    {
      type: 'Image',
      props: { src: { type: 'string', default: '', accepts: ['string'] }, alt: { type: 'string', default: '', accepts: ['string'] } },
      component: Image,
    },
    {
      type: 'Sticker',
      props: { label: { type: 'string', default: '', accepts: ['string'] }, tone: { type: 'enum', options: ['accent', 'quiet'], default: 'accent' } },
      component: Sticker,
    },
  ],
})

export const studioSamples = demoStories.map((story, index) => ({ ...story, type: index === 1 ? 'brief' : 'story' }))

export const studioWidgets = [
  {
    version: 2,
    id: 'story-card',
    name: 'Story card',
    match: [{ path: 'type', op: 'equals', value: 'story' }],
    root: {
      id: 'card',
      type: 'Stack',
      props: { gap: '10px' },
      children: [
        { id: 'image', type: 'Image', bind: { src: 'story.image', alt: 'story.title' } },
        { id: 'section', type: 'Sticker', bind: { label: 'story.section' } },
        { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
        { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
        { id: 'ago', type: 'Text', props: { variant: 'caption' }, bind: { text: 'story.ago' } },
      ],
    },
  },
  {
    version: 2,
    id: 'brief',
    name: 'Brief',
    match: [{ path: 'type', op: 'equals', value: 'brief' }],
    root: {
      id: 'brief',
      type: 'Stack',
      props: { gap: '6px' },
      children: [
        { id: 'label', type: 'Sticker', props: { label: 'In brief', tone: 'quiet' } },
        { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
        { id: 'summary', type: 'Text', props: { variant: 'caption' }, bind: { text: 'story.summary' } },
      ],
    },
  },
]
