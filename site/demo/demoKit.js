import { computed, defineComponent, h } from 'vue'
import { createKit, defineSource } from '@solutions/m03/packages/core/src/index.js'

/**
 * A kit for the site's own demos, made with milestone 3's solution: a `story` source over a story's data, and two
 * blocks of its own, an Image and a Sticker, as an app's kit adds its own beside the built-in ones.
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

const storySource = defineSource({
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
})

export const demoKit = createKit({
  id: 'demo',
  sources: [storySource],
  blocks: [
    { type: 'Image', props: { src: { type: 'string', default: '' }, alt: { type: 'string', default: '' } }, component: Image },
    { type: 'Sticker', props: { label: { type: 'string', default: '' }, tone: { type: 'string', default: 'accent' } }, component: Sticker },
  ],
})

/** Pictures drawn as gradients, so the demos need nothing from the network. */
const picture = (from, to) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="400" height="220" fill="url(#g)"/><circle cx="300" cy="70" r="46" fill="#fff" fill-opacity=".18"/><circle cx="90" cy="180" r="70" fill="#fff" fill-opacity=".1"/></svg>`,
  )}`

export const demoStories = [
  {
    title: 'Rail strike called off after late-night talks',
    summary: 'Unions accepted a revised offer just after 2am.',
    section: 'Breaking',
    ago: '12m ago',
    image: picture('#ff7a3d', '#ff3d8b'),
  },
  {
    title: 'The quiet comeback of the night train',
    summary: 'Sleeper routes are back across Europe, and full.',
    section: 'Travel',
    ago: '1h ago',
    image: picture('#6366f1', '#22d3ee'),
  },
  {
    title: 'A tomato that tastes like summer, in November',
    summary: 'Growers bet on old varieties under new light.',
    section: 'Food',
    ago: '3h ago',
    image: picture('#10b981', '#a3e635'),
  },
]

export const demoCard = {
  id: 'story-card',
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
}
