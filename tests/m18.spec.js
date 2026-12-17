import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, shallowRef } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { createKit, NestedWidget, Widget } from '@curlytail/core'
import { FORMATS, validateDefinition, validateLayout, withRequires } from '@curlytail/core/editing'

const story = { id: 'story', setup: ({ data }) => data.value }
const kit = createKit({ sources: [story] })

const nodeIn = (wrapper, id) => wrapper.find(`[data-node-id="${id}"]`)
const variantOf = (wrapper) => wrapper.get('[data-widget]').attributes('data-variant')

const card = {
  id: 'card',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'kicker', type: 'Text', props: { text: 'News' } },
      { id: 'title', type: 'Text', bind: { text: 'story.title' }, style: { color: 'black', background: 'white' } },
    ],
  },
  variants: [
    { id: 'breaking', group: 'look', when: { if: 'story.isBreaking' }, overrides: { kicker: { props: { text: 'Breaking' } } } },
    { id: 'featured', group: 'look', when: { if: 'story.isFeatured' }, overrides: { kicker: { props: { text: 'Featured' } } } },
    {
      id: 'dark',
      group: 'scheme',
      when: { scheme: 'dark' },
      overrides: { title: { style: { color: 'white', background: null }, hover: { color: 'gold' } } },
    },
    { id: 'loud', group: 'voice', when: { if: 'story.isBreaking' }, overrides: { kicker: { props: { text: 'BREAKING' } } } },
  ],
}
const drawn = (props) => mount(Widget, { props: { kit, definition: card, data: { title: 'Rail strike called off' }, ...props } })

describe('milestone 18: variants in groups', () => {
  it('draws the first that holds in each group, the groups together in the definition’s order', () => {
    const both = drawn({ data: { title: 'Rain', isBreaking: true, isFeatured: true }, scheme: 'light' })
    expect(variantOf(both)).toBe('breaking loud')
    expect(drawn({ data: { title: 'Rain', isFeatured: true }, scheme: 'light' }).text()).toContain('Featured')
    expect(variantOf(drawn({ scheme: 'light' }))).toBe('base')
  })

  it('applies a later group’s overrides over an earlier’s, whatever order they’re named in', () => {
    expect(nodeIn(drawn({ variant: 'loud breaking' }), 'kicker').text()).toBe('BREAKING')
  })

  it('pins one of each group’s separated by spaces, leaving out those the widget hasn’t got', () => {
    expect(variantOf(drawn({ variant: 'breaking gallery dark' }))).toBe('breaking dark')
    expect(variantOf(drawn({ variant: 'gallery', data: { isBreaking: true }, scheme: 'light' }))).toBe('breaking loud')
  })

  it('tests the scheme in a rule, the variant following it', async () => {
    const wrapper = drawn({ scheme: 'dark' })
    expect(variantOf(wrapper)).toBe('dark')
    await wrapper.setProps({ scheme: 'light' })
    expect(variantOf(wrapper)).toBe('base')
  })

  it('overrides a node’s style and states, a null taking one away', () => {
    const title = nodeIn(drawn({ scheme: 'dark' }), 'title')
    expect(title.element.style.color).toBe('white')
    expect(title.element.style.background).toBe('')
    expect(title.element.style.getPropertyValue('--ws-hover-color')).toBe('gold')
    expect(card.root.children[1].style).toEqual({ color: 'black', background: 'white' })
  })

  it('says what’s wrong with a group, an id, a scheme and a style override', () => {
    const wrong = {
      ...card,
      variants: [
        { id: 'two words', when: { if: 'story.isBreaking' } },
        { id: 'dim', group: 'a look', when: { scheme: 'dusk' } },
        { id: 'gone', overrides: { missing: { style: { color: 'red' } } } },
      ],
    }
    expect(validateDefinition(kit, wrong)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ variant: 'two words', message: expect.stringContaining('has a space') }),
        expect.objectContaining({ variant: 'dim', message: 'A variant’s group is a name, with no spaces' }),
        expect.objectContaining({ variant: 'dim', message: 'Unknown scheme "dusk": a rule tests "light" or "dark"' }),
        expect.objectContaining({ variant: 'gone', nodeId: 'missing', message: "Overrides a node that doesn't exist" }),
      ]),
    )
  })
})

const widget = (id, root, match) => ({ id, root, ...(match && { match }) })
const nested = (id, props, bind) => ({ id, type: 'Widget', props, ...(bind && { bind }) })
const byline = widget('byline', { id: 'name', type: 'Text', bind: { text: 'story.title' } })
const article = widget('article', {
  id: 'article',
  type: 'Stack',
  children: [{ id: 'title', type: 'Text', bind: { text: 'story.title' } }, nested('author', { widget: 'byline' }, { data: 'story.author' })],
})
const draw = (definitions, data, definition = definitions[0]) => mount(Widget, { props: { kit, definition, definitions, data } })
const widgetsDrawn = (wrapper) => wrapper.findAll('[data-widget]').map((root) => root.attributes('data-widget'))

describe('milestone 18: a widget inside another', () => {
  it('draws the widget a Widget block names, with the data bound to it, else the outer widget’s', () => {
    const withAuthor = draw([article, byline], { title: 'Rain', author: { title: 'Ada' } })
    expect(withAuthor.get('[data-widget="article"] [data-widget="byline"]').text()).toBe('Ada')
    const echo = widget('echo', nested('again', { widget: 'byline' }))
    expect(draw([echo, byline], { title: 'Rain' }).get('[data-widget="byline"]').text()).toBe('Rain')
  })

  it('draws, naming none, the first widget its data matches that isn’t drawn around it', () => {
    const isQuote = [{ path: 'type', op: 'equals', value: 'quote' }]
    const quote = widget('quote', { id: 'words', type: 'Text', bind: { text: 'story.title' } }, isQuote)
    const any = widget('any', nested('inner', {}))
    expect(draw([any, quote], { type: 'quote', title: 'Hi' }).get('[data-widget="quote"]').text()).toBe('Hi')
    expect(widgetsDrawn(draw([any, quote], { type: 'news', title: 'Hi' }))).toEqual(['any'])
  })

  it('never draws a widget inside itself, directly or through another', () => {
    const itself = widget('itself', { id: 'box', type: 'Stack', children: [nested('again', { widget: 'itself' })] })
    expect(widgetsDrawn(draw([itself], {}))).toEqual(['itself'])
    const ping = widget('ping', nested('to-pong', { widget: 'pong' }))
    const pong = widget('pong', nested('to-ping', { widget: 'ping' }))
    expect(widgetsDrawn(draw([ping, pong], {}))).toEqual(['ping', 'pong'])
  })

  it('stops four widgets inside the first', () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g']
    const next = (at) => (at < ids.length - 1 ? nested(`to-${ids[at + 1]}`, { widget: ids[at + 1] }) : { id: 'end', type: 'Text' })
    const chain = ids.map((id, at) => widget(id, next(at)))
    expect(widgetsDrawn(draw(chain, {}))).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('marks the nodes it draws as nested, so an editor picks the block', () => {
    const wrapper = draw([article, byline], { title: 'Rain', author: { title: 'Ada' } })
    expect(wrapper.find('[data-widget="byline"] [data-nested-node-id="name"]').exists()).toBe(true)
    expect(wrapper.find('[data-widget="byline"] [data-node-id]').exists()).toBe(false)
    expect(nodeIn(wrapper, 'author').classes()).toContain('w-widget')
  })

  it('lets a kit’s own block draw each of its items with the library’s widgets, through NestedWidget', () => {
    const Shelf = defineComponent({
      props: { items: { type: Array, default: () => [] } },
      setup: (props) => () => h('ul', props.items.map((item) => h('li', [h(NestedWidget, { widget: 'byline', data: item })]))),
    })
    const shelf = { type: 'Shelf', props: { items: { type: 'string', default: '' } }, component: Shelf }
    const list = widget('list', { id: 'shelf', type: 'Shelf', bind: { items: 'story.items' } })
    const data = { items: [{ title: 'One' }, { title: 'Two' }] }
    const shelfKit = createKit({ sources: [story], blocks: [shelf] })
    const wrapper = mount(Widget, { props: { kit: shelfKit, definition: list, definitions: [list, byline], data } })
    expect(wrapper.findAll('li').map((item) => item.text())).toEqual(['One', 'Two'])
  })
})

describe('milestone 18: format features', () => {
  const layout = { version: FORMATS.layout.write, sections: [{ slots: [{ id: 'lead' }] }] }

  it('knows its features by id, the first ones first: the list only ever grows', () => {
    expect(FORMATS.features.slice(0, 2)).toEqual(['layout-widths', 'section-bands'])
  })

  it('says the features a layout uses before it’s published, and nothing when it uses none', () => {
    expect(withRequires({ ...layout, widths: { 'video-card': 'full' } }, 'layout').requires).toEqual(['layout-widths'])
    const banded = { ...layout, sections: [{ style: { background: 'linen' }, slots: [{ id: 'lead' }] }] }
    expect(withRequires(banded, 'layout').requires).toEqual(['section-bands'])
    expect(withRequires(layout, 'layout')).toBe(layout)
    expect(withRequires({ ...layout, requires: ['layout-widths'] }, 'layout')).not.toHaveProperty('requires')
  })

  it('refuses a layout or a widget needing a feature it doesn’t know, in a sentence', () => {
    const needs = (feature) => `It needs ${feature}, which this Curlytail doesn't know: it was made with a newer one`
    const carousel = { ...layout, requires: ['layout-carousel'] }
    expect(validateLayout(kit, carousel)).toEqual([expect.objectContaining({ message: needs('layout-carousel') })])
    expect(validateLayout(kit, { ...layout, requires: ['layout-widths'] })).toEqual([])
    const sparkly = { ...byline, requires: ['widget-sparkles'] }
    expect(validateDefinition(kit, sparkly)).toEqual(expect.arrayContaining([expect.objectContaining({ message: needs('widget-sparkles') })]))
  })
})

describe('milestone 18: a block that fails', () => {
  const tracked = []
  const throws = (message) => () => {
    throw new Error(message)
  }
  const Broken = { type: 'Broken', props: {}, component: defineComponent({ setup: throws('votes is not iterable') }) }
  const app = { id: 'app', setup: () => ({ fails: throws('no network') }) }
  const failing = createKit({ sources: [app], blocks: [Broken], track: (event) => tracked.push(event) })
  const storyOf = (...children) => ({ id: 'story', root: { id: 'card', type: 'Stack', children } })
  const title = { id: 'title', type: 'Text', props: { text: 'Still here' } }

  beforeEach(() => {
    tracked.length = 0
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })
  afterEach(() => vi.restoreAllMocks())

  it('stops only itself, its siblings drawn, and says so to the track', async () => {
    const wrapper = mount(Widget, { props: { kit: failing, definition: storyOf({ id: 'poll', type: 'Broken' }, title) } })
    await flushPromises()
    expect(nodeIn(wrapper, 'poll').exists()).toBe(false)
    expect(nodeIn(wrapper, 'title').text()).toBe('Still here')
    expect(tracked).toEqual([expect.objectContaining({ type: 'error', widget: 'story', node: 'poll', drawing: true })])
  })

  it('is tried again once it’s changed', async () => {
    const definition = shallowRef(storyOf({ id: 'poll', type: 'Broken' }))
    const wrapper = mount(() => h(Widget, { kit: failing, definition: definition.value }))
    await flushPromises()
    definition.value = storyOf({ id: 'poll', type: 'Text', props: { text: 'Fixed' } })
    await flushPromises()
    expect(nodeIn(wrapper, 'poll').text()).toBe('Fixed')
  })

  it('leaves the widget as it was when an action throws, said to the track as stopping nothing', async () => {
    const retry = { id: 'retry', type: 'Button', props: { label: 'Retry' }, on: { click: 'app.fails' } }
    const wrapper = mount(Widget, { props: { kit: failing, definition: storyOf(retry, title) } })
    await nodeIn(wrapper, 'retry').trigger('click')
    expect(nodeIn(wrapper, 'retry').text()).toBe('Retry')
    expect(nodeIn(wrapper, 'title').text()).toBe('Still here')
    expect(tracked.find((event) => event.type === 'error')).toEqual(expect.objectContaining({ node: 'retry', drawing: false }))
  })
})
