import { computed, ref } from 'vue'
import { coreAt } from '../solutions.js'
import { demoKit, demoStories } from './demoKit.js'

/**
 * Chapter 8's kit, made with milestone 8's own `createKit`: a `story` source whose fields say their types (what
 * validation checks bindings against), an `actions` source with a `save` action, and the demo's Sticker block.
 */
const { createKit, defineSource } = coreAt(8)

const saved = ref(false)

const storySource = defineSource({
  id: 'story',
  fields: {
    title: { type: 'string' },
    summary: { type: 'string' },
    section: { type: 'string' },
    ago: { type: 'string' },
    isSaved: { type: 'boolean' },
  },
  setup: ({ data }) => ({
    title: computed(() => data.value?.title),
    summary: computed(() => data.value?.summary),
    section: computed(() => data.value?.section),
    ago: computed(() => data.value?.ago),
    isSaved: saved,
  }),
})

const actionsSource = defineSource({
  id: 'actions',
  fields: { save: { type: 'action' } },
  setup: () => ({ save: () => (saved.value = !saved.value) }),
})

// The demo's Sticker, its label taking a binding to words: validation refuses a binding a prop doesn't say it accepts.
const stickerBlock = {
  ...demoKit.blocks.Sticker,
  props: { ...demoKit.blocks.Sticker.props, label: { type: 'string', default: '', accepts: ['string'] } },
}

export const c08Kit = createKit({ id: 'c08', sources: [storySource, actionsSource], blocks: [stickerBlock] })

export const c08Story = (({ image: _image, ...story }) => story)(demoStories[1])

export const c08Card = {
  version: 2,
  id: 'story-card',
  root: {
    id: 'card',
    type: 'Card',
    children: [
      { id: 'section', type: 'Sticker', slot: 'header', bind: { label: 'story.section' } },
      { id: 'ago', type: 'Text', slot: 'header', props: { variant: 'caption' }, bind: { text: 'story.ago' } },
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
      { id: 'save', type: 'Button', slot: 'footer', props: { label: 'Save' }, bind: { active: 'story.isSaved' }, on: { click: 'actions.save' } },
    ],
  },
}

/** Mistakes to try, each a change to the card: what an editor, a hand-edited file or an AI might write. */
export const c08Mistakes = [
  { label: 'A misspelt path', change: (card) => (card.root.children[2].bind.text = 'story.headline') },
  { label: 'A block the kit hasn’t got', change: (card) => (card.root.children[3].type = 'Hologram') },
  { label: 'A prop it hasn’t got', change: (card) => (card.root.children[2].props.colour = 'red') },
  { label: 'item outside a Repeat', change: (card) => (card.root.children[3].bind.text = 'item.title') },
  { label: 'A slot it hasn’t got', change: (card) => (card.root.children[4].slot = 'aside') },
  { label: 'An old version', change: (card) => (card.version = 1) },
]
