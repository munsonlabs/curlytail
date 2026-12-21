import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { NestedWidget, Widget, createKit, defineBlock } from '@curlytail/core'
import type { Definition, TreeNode } from '@curlytail/core'

const story = {
  id: 'story',
  fields: { title: { type: 'string' as const }, author: { type: 'object' as const }, type: { type: 'string' as const } },
  setup: ({ data }: { data: { value: unknown } }) => data.value,
}
const kit = createKit({ sources: [story] })

const widget = (id: string, root: TreeNode, match?: Definition['match']): Definition => ({ version: 2, id, root, ...(match && { match }) })
const nested = (id: string, props: Record<string, unknown>, bind?: Record<string, string>): TreeNode => ({
  id,
  type: 'Widget',
  props,
  ...(bind && { bind }),
})

const byline = widget('byline', { id: 'name', type: 'Text', bind: { text: 'story.title' } })
const card = widget('card', {
  id: 'card',
  type: 'Stack',
  children: [{ id: 'title', type: 'Text', bind: { text: 'story.title' } }, nested('author', { widget: 'byline' }, { data: 'story.author' })],
})

const draw = (definitions: Definition[], data: unknown, definition = definitions[0]) =>
  mount(Widget, { props: { kit, definition, definitions, data } })

describe('a Widget block', () => {
  it('draws the widget it names with the data bound to it', () => {
    const drawn = draw([card, byline], { title: 'Rain', author: { title: 'Ada' } })
    expect(drawn.find('[data-widget="card"] [data-widget="byline"]').text()).toBe('Ada')
  })

  it('draws, given no data, what the widget around it draws', () => {
    const echo = widget('echo', nested('again', { widget: 'byline' }))
    expect(draw([echo, byline], { title: 'Rain' }).find('[data-widget="byline"]').text()).toBe('Rain')
  })

  it('draws, naming none, the first widget the data matches that isn’t drawn around it', () => {
    const quote = widget('quote', { id: 'words', type: 'Text', bind: { text: 'story.title' } }, [{ path: 'type', op: 'equals', value: 'quote' }])
    const any = widget('any', nested('inner', {}))
    expect(draw([any, quote], { type: 'quote', title: 'Hi' }).find('[data-widget="quote"]').text()).toBe('Hi')
    expect(draw([any, quote], { type: 'news', title: 'Hi' }).find('.w-widget').text()).toBe('')
  })

  it('draws nothing where a widget would draw itself, directly or through another', () => {
    const itself = widget('itself', { id: 'box', type: 'Box', children: [nested('again', { widget: 'itself' })] })
    expect(draw([itself], {}).findAll('[data-widget="itself"]')).toHaveLength(1)
    const ping = widget('ping', nested('to-pong', { widget: 'pong' }))
    const pong = widget('pong', nested('to-ping', { widget: 'ping' }))
    expect(
      draw([ping, pong], {})
        .findAll('[data-widget]')
        .map((root) => root.attributes('data-widget')),
    ).toEqual(['ping', 'pong'])
  })

  it('stops nesting at its deepest', () => {
    const chain = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id, at, ids) =>
      widget(id, at < ids.length - 1 ? nested(`to-${ids[at + 1]}`, { widget: ids[at + 1] }) : { id: 'end', type: 'Text' }),
    )
    expect(
      draw(chain, {})
        .findAll('[data-widget]')
        .map((root) => root.attributes('data-widget')),
    ).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('marks the nodes it draws as nested, so an editor picks the block itself', () => {
    const drawn = draw([card, byline], { title: 'Rain', author: { title: 'Ada' } })
    expect(drawn.find('[data-widget="byline"] [data-nested-node-id="name"]').exists()).toBe(true)
    expect(drawn.find('[data-widget="byline"] [data-node-id]').exists()).toBe(false)
    expect(drawn.get('[data-node-id="author"]').classes()).toContain('w-widget')
  })

  it('draws nothing for a widget the library hasn’t got, or with no library around it', () => {
    expect(
      draw([widget('lost', nested('gone', { widget: 'missing' }))], {})
        .find('.w-widget')
        .exists(),
    ).toBe(false)
    expect(
      mount(Widget, { props: { kit, definition: card, data: {} } })
        .find('.w-widget')
        .exists(),
    ).toBe(false)
  })
})

describe('NestedWidget', () => {
  it('lets a kit’s own block draw each of its items with the library’s widgets', () => {
    const Shelf = defineComponent({
      props: { items: { type: Array, default: () => [] } },
      setup: (props) => () =>
        h(
          'ul',
          props.items.map((item) => h('li', [h(NestedWidget, { widget: 'byline', data: item })])),
        ),
    })
    const shelf = defineBlock({ type: 'Shelf', props: { items: { type: 'string', default: '', accepts: ['list'] } }, component: Shelf })
    const withShelf = createKit({ sources: [{ ...story, fields: { ...story.fields, items: { type: 'list' } } }], blocks: [shelf] })
    const list = widget('list', { id: 'shelf', type: 'Shelf', bind: { items: 'story.items' } })
    const drawn = mount(Widget, {
      props: { kit: withShelf, definition: list, definitions: [list, byline], data: { items: [{ title: 'One' }, { title: 'Two' }] } },
    })
    expect(drawn.findAll('li').map((item) => item.text())).toEqual(['One', 'Two'])
  })
})
