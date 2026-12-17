import { computed, defineComponent, h, reactive } from 'vue'
import { coreAt } from '../solutions.js'
import { demoStories } from './demoKit.js'

/**
 * Chapter 4's demo: a story card with Read and Save buttons, drawn by milestone 4's own solution, and a kit whose guard
 * is a paywall. Its Image and Sticker blocks are shared with chapters 5 and 6 (`storyBlocks`), which make kits of their
 * own with their own milestone's `createKit`.
 */

const Image = defineComponent({
  name: 'ChapterImage',
  props: { src: { type: String, default: '' }, alt: { type: String, default: '' }, shape: { type: String, default: 'banner' } },
  setup: (props) => () =>
    props.src
      ? h('img', {
          src: props.src,
          alt: props.alt,
          style: {
            display: 'block',
            objectFit: 'cover',
            borderRadius: '12px',
            ...(props.shape === 'side' ? { width: '38%', flexShrink: 0, aspectRatio: '1' } : { width: '100%', aspectRatio: '400 / 220' }),
          },
        })
      : null,
})

const TONES = { accent: 'linear-gradient(120deg, #ff7a3d, #ff3d8b)', alert: '#dc2626', calm: '#4f46e5' }

const Sticker = defineComponent({
  name: 'ChapterSticker',
  props: { label: { type: String, default: '' }, tone: { type: String, default: 'accent' } },
  setup: (props) => () =>
    props.label
      ? h(
          'span',
          {
            style: {
              alignSelf: 'flex-start',
              padding: '0.15rem 0.55rem',
              borderRadius: '999px',
              fontSize: '0.68rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: '#fff',
              background: TONES[props.tone] ?? TONES.accent,
            },
          },
          props.label,
        )
      : null,
})

/** The Image and Sticker blocks, as an app's kit adds its own beside the built-in ones. */
export const storyBlocks = [
  {
    type: 'Image',
    props: {
      src: { type: 'string', default: '' },
      alt: { type: 'string', default: '' },
      shape: { type: 'enum', options: ['banner', 'side'], default: 'banner' },
    },
    component: Image,
  },
  {
    type: 'Sticker',
    props: { label: { type: 'string', default: '' }, tone: { type: 'enum', options: ['accent', 'alert', 'calm'], default: 'accent' } },
    component: Sticker,
  },
]

/** Two stories for the paywall: one anyone reads, one for members. */
export const paywallStories = [
  { id: 'night-train', ...demoStories[1], premium: false },
  { id: 'tomato', ...demoStories[2], section: 'Members', premium: true },
]

/**
 * A kit whose guard is a paywall: opening a members' story is stopped unless `isSubscriber()`. With `asksFirst()`, the
 * guard answers a promise, as one that checks with a server would. `onAsked` hears each time the guard is asked,
 * `onBlocked` each story it stops (the app would show its paywall), `onRan` each action that ran, and `onTrack`
 * everything the kit's track is told.
 */
export function createPaywallKit({ isSubscriber, asksFirst, onAsked, onBlocked, onRan, onTrack }) {
  const { createKit } = coreAt(4)
  const saved = reactive(new Set())

  const storySource = {
    id: 'story',
    fields: {
      id: { type: 'string' },
      title: { type: 'string' },
      summary: { type: 'string' },
      section: { type: 'string' },
      image: { type: 'string' },
      isSaved: { type: 'boolean' },
      saveLabel: { type: 'string' },
    },
    setup: ({ data }) => ({
      id: computed(() => data.value?.id),
      title: computed(() => data.value?.title),
      summary: computed(() => data.value?.summary),
      section: computed(() => data.value?.section),
      image: computed(() => data.value?.image),
      isSaved: computed(() => saved.has(data.value?.id)),
      saveLabel: computed(() => (saved.has(data.value?.id) ? 'Saved' : 'Save')),
    }),
  }

  const actionsSource = {
    id: 'actions',
    fields: { open: { type: 'action' }, save: { type: 'action' } },
    setup: ({ data }) => ({
      // Called with nothing (a tap on the card), it opens the card's own story.
      open: (title) => onRan(title === undefined ? `open(): no argument, so this card’s own story` : `open("${title}")`),
      save: (id) => {
        if (saved.has(id)) saved.delete(id)
        else saved.add(id)
        onRan(`save("${id}"): ${saved.has(id) ? 'saved' : 'unsaved'}`)
      },
    }),
  }

  const allows = ({ action, data }) => action !== 'actions.open' || !data?.premium || isSubscriber()

  function guard(event) {
    onAsked(event)
    const answer = () => {
      const ok = allows(event)
      if (!ok) onBlocked(event.data)
      return ok
    }
    if (!asksFirst()) return answer()
    return new Promise((resolve) => setTimeout(() => resolve(answer()), 700))
  }

  return createKit({ id: 'paywall', sources: [storySource, actionsSource], blocks: storyBlocks, guard, track: onTrack })
}

export const paywallCard = {
  id: 'story-card',
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '10px' },
    on: { click: 'actions.open' },
    children: [
      { id: 'image', type: 'Image', bind: { src: 'story.image', alt: 'story.title' } },
      { id: 'section', type: 'Sticker', bind: { label: 'story.section' } },
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
      {
        id: 'buttons',
        type: 'Stack',
        props: { direction: 'row', gap: '8px' },
        children: [
          { id: 'read', type: 'Button', props: { label: 'Read' }, on: { click: { action: 'actions.open', arg: 'story.title' } } },
          {
            id: 'save',
            type: 'Button',
            props: { label: 'Save' },
            bind: { label: 'story.saveLabel', active: 'story.isSaved' },
            on: { click: { action: 'actions.save', arg: 'story.id' } },
          },
        ],
      },
    ],
  },
}
