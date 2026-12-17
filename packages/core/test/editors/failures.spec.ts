import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, ref, shallowRef, watch } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit, defineBlock } from '@curlytail/core'
import type { Definition, TrackEvent } from '@curlytail/core'
// Vue's words for where an error happened are a development build's; a production build's codes can't be raised here.
import { stoppedDrawing } from '../../src/render/failures'

const Broken = defineBlock({
  type: 'Broken',
  props: {},
  component: defineComponent({
    setup() {
      throw new Error('votes is not iterable')
    },
  }),
})
const BrokenDrawing = defineBlock({
  type: 'BrokenDrawing',
  props: {},
  component: () => {
    throw new Error('no chart to draw')
  },
})

const tracked: TrackEvent[] = []
const counter = { id: 'counter', fields: { count: { type: 'number' as const } }, setup: ({ data }: { data: { value: unknown } }) => data }
const app = {
  id: 'app',
  fields: { fails: { type: 'action' as const } },
  setup: () => ({
    fails: () => {
      throw new Error('no network')
    },
  }),
}
const kit = createKit({ sources: [app], blocks: [Broken, BrokenDrawing], track: (event) => tracked.push(event) })

const storyOf = (...children: Definition['root'][]): Definition => ({ version: 2, id: 'story', root: { id: 'card', type: 'Stack', children } })
const title = { id: 'title', type: 'Text', props: { text: 'Still here' } }

beforeEach(() => {
  tracked.length = 0
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => vi.restoreAllMocks())

describe('a block that fails', () => {
  it('stops only itself when it throws as it’s set up, its siblings drawn, and says so to the track', async () => {
    const wrapper = mount(Widget, { props: { kit, definition: storyOf({ id: 'poll', type: 'Broken' }, title) } })
    await flushPromises()
    expect(wrapper.find('[data-node-id="poll"]').exists()).toBe(false)
    expect(wrapper.get('[data-node-id="title"]').text()).toBe('Still here')
    expect(tracked).toEqual([expect.objectContaining({ type: 'error', widget: 'story', node: 'poll', drawing: true })])
    expect(String((tracked[0] as { error: unknown }).error)).toContain('votes is not iterable')
  })

  it('stops only itself when it throws as it’s drawn', async () => {
    const wrapper = mount(Widget, { props: { kit, definition: storyOf({ id: 'chart', type: 'BrokenDrawing' }, title) } })
    await flushPromises()
    expect(wrapper.get('[data-node-id="title"]').text()).toBe('Still here')
    expect(tracked).toEqual([expect.objectContaining({ node: 'chart', drawing: true })])
  })

  it('is tried again once it’s changed', async () => {
    const definition = shallowRef(storyOf({ id: 'poll', type: 'Broken' }))
    const wrapper = mount(() => h(Widget, { kit, definition: definition.value }))
    await flushPromises()
    definition.value = storyOf({ id: 'poll', type: 'Text', props: { text: 'Fixed' } })
    await flushPromises()
    expect(wrapper.get('[data-node-id="poll"]').text()).toBe('Fixed')
  })
})

describe('an error that stops nothing drawing', () => {
  it('in an action leaves the widget as it was, said to the track', async () => {
    const definition = storyOf({ id: 'retry', type: 'Button', props: { label: 'Retry' }, on: { click: 'app.fails' } }, title)
    const wrapper = mount(Widget, { props: { kit, definition } })
    await wrapper.get('[data-node-id="retry"]').trigger('click')
    expect(wrapper.get('[data-node-id="retry"]').text()).toBe('Retry')
    expect(wrapper.get('[data-node-id="title"]').text()).toBe('Still here')
    expect(tracked.find((event) => event.type === 'error')).toEqual(expect.objectContaining({ node: 'retry', drawing: false }))
  })

  it('in a watcher leaves the widget as it was', async () => {
    const Counter = defineBlock({
      type: 'Counter',
      props: { count: { type: 'number', default: 0 } },
      component: defineComponent({
        props: { count: { type: Number, default: 0 } },
        setup(props) {
          watch(
            () => props.count,
            () => {
              throw new Error('counted wrong')
            },
          )
          return () => h('p', String(props.count))
        },
      }),
    })
    const counting = createKit({ sources: [counter], blocks: [Counter], track: (event) => tracked.push(event) })
    const definition: Definition = { version: 2, id: 'counter', root: { id: 'count', type: 'Counter', bind: { count: 'counter.count' } } }
    const data = ref({ count: 1 })
    const wrapper = mount(() => h(Widget, { kit: counting, definition, data: data.value }))
    data.value = { count: 2 }
    await flushPromises()
    expect(wrapper.get('[data-node-id="count"]').text()).toBe('2')
    expect(tracked).toEqual([expect.objectContaining({ node: 'count', drawing: false })])
  })
})

describe('what Vue says stopped drawing', () => {
  it('is a setup or a render function, in words or as a production build’s code', () => {
    for (const info of [
      'setup function',
      'render function',
      'https://vuejs.org/error-reference/#runtime-0',
      'https://vuejs.org/error-reference/#runtime-1',
    ])
      expect(stoppedDrawing(info)).toBe(true)
    for (const info of [
      'component event handler',
      'watcher callback',
      'https://vuejs.org/error-reference/#runtime-5',
      'https://vuejs.org/error-reference/#runtime-10',
    ])
      expect(stoppedDrawing(info)).toBe(false)
  })
})
