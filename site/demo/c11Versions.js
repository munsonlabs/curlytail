import { computed, defineComponent, h } from 'vue'
import { createKit } from '@solutions/m11/packages/core/src/index.js'
import { readDefinition, validateDefinition } from '@solutions/m11/packages/core/src/editing.js'

/**
 * Chapter 11's demo, made with milestone 11's solution: a kit whose Sticker block renamed its prop `text` to `label`
 * (`renamedFrom`), and a widget published before it did, still saying `text`.
 */

const Sticker = defineComponent({
  name: 'DemoSticker',
  props: { label: { type: String, default: '' } },
  setup: (props) => () => (props.label ? h('span', { class: 'demo-badge' }, props.label) : null),
})

const storySource = {
  id: 'story',
  fields: { title: { type: 'string' }, section: { type: 'string' } },
  setup: ({ data }) => ({
    title: computed(() => data.value?.title),
    section: computed(() => data.value?.section),
  }),
}

export const versionsKit = createKit({
  id: 'demo',
  sources: [storySource],
  blocks: [{ type: 'Sticker', props: { label: { type: 'string', default: '', accepts: ['string'], renamedFrom: 'text' } }, component: Sticker }],
})

export const story = { title: 'The quiet comeback of the night train', section: 'Travel' }

/** Published last spring, when Sticker's prop was `text`. */
export const oldWidget = {
  version: 2,
  id: 'tagged-story',
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '8px' },
    children: [
      {
        id: 'tags',
        type: 'Stack',
        props: { direction: 'row', gap: '6px' },
        children: [
          { id: 'new', type: 'Sticker', props: { text: 'New' } },
          { id: 'section', type: 'Sticker', bind: { text: 'story.section' } },
        ],
      },
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
    ],
  },
  variants: [{ id: 'quiet', overrides: { new: { props: { text: 'Fresh' } } } }],
}

/** What this Curlytail and kit make of a published widget: how it's read, and what's wrong with it. */
export function readPublished(published) {
  const read = readDefinition(versionsKit, published)
  return { ...read, issues: validateDefinition(versionsKit, published) }
}
