import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit, defineBlock } from '@curlytail/core'
import type { Definition, Placeholder } from '@curlytail/core'

const Broken = defineBlock({
  type: 'Broken',
  props: {},
  component: defineComponent({
    setup() {
      throw new Error('votes is not iterable')
    },
  }),
})
const story = {
  id: 'story',
  fields: { title: { type: 'string' as const }, image: { type: 'string' as const } },
  setup: ({ data }: { data: unknown }) => data,
}
const kit = createKit({ sources: [story], blocks: [Broken] })

const card: Definition = {
  version: 2,
  id: 'card',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'photo', type: 'Image', bind: { src: 'story.image', alt: 'story.title' } },
      { id: 'blank', type: 'Text', props: { text: '' } },
      { id: 'title', type: 'Text', bind: { text: 'story.title' } },
      { id: 'empty', type: 'Stack' },
    ],
  },
}

// What an editor gives: words for why, as each stands in.
const said = ({ node, block, empty, error }: Placeholder) => h('em', `${block.type} ${node.id}: ${error ? 'failed' : (empty ?? 'nothing')}`)

const data = ref<Record<string, unknown>>({})
const draw = (props: { definition: Definition; definitions?: Definition[] }, placeholder: typeof said | null = said) =>
  mount(() => h(Widget, { kit, data: data.value, ...props }, placeholder ? { placeholder } : {}))

const standingIn = (wrapper: ReturnType<typeof draw>) =>
  wrapper
    .findAll('[data-placeholder]')
    .map((element) => `${element.attributes('data-node-id') ?? element.attributes('data-nested-node-id')} ${element.text()}`)

beforeEach(() => {
  data.value = { title: 'Teapot' }
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => vi.restoreAllMocks())

describe('placeholders, in an editor', () => {
  it('stand in for a block that drew nothing, picked by its id, saying what it read that was empty', async () => {
    const wrapper = draw({ definition: card })
    await flushPromises()
    expect(standingIn(wrapper)).toEqual(['photo Image photo: story.image', 'blank Text blank: nothing'])
    expect(wrapper.get('[data-node-id="title"]').text()).toBe('Teapot')
  })

  it('go as soon as the block has something to draw', async () => {
    const wrapper = draw({ definition: card })
    await flushPromises()
    data.value = { title: 'Teapot', image: 'https://example.com/teapot.jpg' }
    await flushPromises()
    expect(standingIn(wrapper)).toEqual(['blank Text blank: nothing'])
    expect(wrapper.find('[data-node-id="photo"] img').exists()).toBe(true)
  })

  it('stand in for a block that failed, saying so', async () => {
    const wrapper = draw({ definition: { version: 2, id: 'poll', root: { id: 'card', type: 'Stack', children: [{ id: 'poll', type: 'Broken' }] } } })
    await flushPromises()
    expect(standingIn(wrapper)).toEqual(['poll Broken poll: failed'])
  })

  it('stand in once for a component whose root drew nothing, at its use, and never for its Slot', async () => {
    const badge: Definition = {
      version: 2,
      kind: 'component',
      id: 'badge',
      name: 'Badge',
      root: { id: 'label', type: 'Text', bind: { text: 'props.text' } },
      props: { text: { type: 'string' } },
    }
    const frame: Definition = {
      version: 2,
      kind: 'component',
      id: 'frame',
      root: { id: 'box', type: 'Stack', children: [{ id: 'content', type: 'Slot' }] },
    }
    const definition: Definition = {
      version: 2,
      id: 'framed',
      root: {
        id: 'use',
        type: 'frame',
        children: [
          { id: 'tag', type: 'badge' },
          { id: 'title', type: 'Text', bind: { text: 'story.title' } },
        ],
      },
    }
    const wrapper = draw({ definition, definitions: [badge, frame, definition] })
    await flushPromises()
    expect(standingIn(wrapper)).toEqual(['tag badge tag: nothing'])
  })

  it('never stand in for a nested widget’s nodes, only for a Widget block with nothing to draw', async () => {
    const inner: Definition = { version: 2, id: 'inner', root: { id: 'inner-photo', type: 'Image', bind: { src: 'story.image' } } }
    const outer: Definition = {
      version: 2,
      id: 'outer',
      root: {
        id: 'card',
        type: 'Stack',
        children: [
          { id: 'nest', type: 'Widget', props: { widget: 'inner' } },
          { id: 'gone', type: 'Widget', props: { widget: 'missing' } },
        ],
      },
    }
    const wrapper = draw({ definition: outer, definitions: [outer, inner] })
    await flushPromises()
    expect(standingIn(wrapper)).toEqual(['gone Widget gone: nothing'])
  })

  it('never appear in an app, which gives none', async () => {
    const wrapper = draw({ definition: card }, null)
    await flushPromises()
    expect(wrapper.find('[data-placeholder]').exists()).toBe(false)
    expect(wrapper.find('[data-node-id="photo"]').exists()).toBe(false)
  })
})
