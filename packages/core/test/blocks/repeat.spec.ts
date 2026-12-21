import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { computed, nextTick, reactive } from 'vue'
import { Widget, createKit, defineSource } from '@curlytail/core'
import type { Kit, TreeNode } from '@curlytail/core'

interface Briefing {
  title: string
  tags?: unknown[]
  stories?: { id: string; title: string; tags: string[] }[]
}

const briefing: Briefing = {
  title: 'Your morning briefing',
  tags: ['transport', 'city', 'weather'],
  stories: [
    { id: 'a', title: 'Rail strike off', tags: ['transport'] },
    { id: 'b', title: 'Harbour scheme approved', tags: ['city', 'planning'] },
  ],
}

const briefingSource = defineSource<Briefing>({
  id: 'briefing',
  fields: { title: { type: 'string' }, tags: { type: 'list' }, stories: { type: 'list' } },
  setup: ({ data }) => ({
    title: computed(() => data.value.title),
    tags: computed(() => data.value.tags),
    stories: computed(() => data.value.stories),
  }),
})

const kit = createKit({ sources: [briefingSource] })
const text = (id: string, path: string): TreeNode => ({ id, type: 'Text', bind: { text: path } })
const repeat = (items: string, children: TreeNode[], props: Record<string, unknown> = {}): TreeNode => ({
  id: 'list',
  type: 'Repeat',
  props,
  bind: { items },
  children,
})

const draw = (root: TreeNode, { data = briefing, using = kit }: { data?: Briefing; using?: Kit } = {}) =>
  mount(Widget, { props: { kit: using, definition: { version: 2, id: 'briefing', root }, data } })
const texts = (wrapper: VueWrapper) => wrapper.findAll('p').map((p) => p.text())

describe('a Repeat', () => {
  it('keeps each item’s drawing as one is put in at the top, keyed by its id, and by place where ids repeat', async () => {
    const data = reactive<Briefing>({ ...briefing, stories: [...briefing.stories!] })
    const wrapper = draw(repeat('briefing.stories', [text('title', 'item.title')]), { data })
    const harbour = wrapper.findAll('p')[1]!.element
    data.stories!.unshift({ id: 'c', title: 'Tram line opens', tags: [] }, { id: 'c', title: 'Tram line opens', tags: [] })
    await nextTick()
    expect(texts(wrapper)).toEqual(['Tram line opens', 'Tram line opens', 'Rail strike off', 'Harbour scheme approved'])
    expect(wrapper.findAll('p')[3]!.element).toBe(harbour)
  })

  it('keys an id given as a number apart from the same id given as a string', async () => {
    const stories = [
      { id: 1, title: 'Rail strike off' },
      { id: '1', title: 'Harbour scheme approved' },
    ]
    const data = reactive({ ...briefing, stories }) as Briefing
    const wrapper = draw(repeat('briefing.stories', [text('title', 'item.title')]), { data })
    const rail = wrapper.findAll('p')[0]!.element
    data.stories!.reverse()
    await nextTick()
    expect(texts(wrapper)).toEqual(['Harbour scheme approved', 'Rail strike off'])
    expect(wrapper.findAll('p')[1]!.element).toBe(rail)
  })

  it('draws its children once for each item of the list it’s bound to, each reading its own as item', () => {
    expect(texts(draw(repeat('briefing.tags', [text('tag', 'item')])))).toEqual(['transport', 'city', 'weather'])
  })

  it('says where each item sits under repeat: its index, its number, first, last and the count', () => {
    const children = [
      text('index', 'repeat.index'),
      text('number', 'repeat.number'),
      { id: 'first', type: 'Text', if: 'repeat.first', props: { text: 'first' } },
      { id: 'last', type: 'Text', if: 'repeat.last', props: { text: 'last' } },
      text('count', 'repeat.count'),
    ]
    expect(texts(draw(repeat('briefing.stories', children)))).toEqual(['0', '1', 'first', '2', '1', '2', 'last', '2'])
  })

  it('draws no more than its limit, and counts only what it draws', () => {
    expect(texts(draw(repeat('briefing.tags', [text('count', 'repeat.count')], { limit: 2 })))).toEqual(['2', '2'])
  })

  it('draws nothing at all for an empty list, a missing one or anything that isn’t a list', () => {
    for (const tags of [[], undefined, 'transport']) {
      const wrapper = draw(repeat('briefing.tags', [text('tag', 'item')]), { data: { ...briefing, tags: tags as unknown[] } })
      expect(wrapper.find('[data-node-id="list"]').exists()).toBe(false)
    }
  })

  it('reads an item that is 0 or empty as it is, not as the node’s own value', () => {
    const tag = { id: 'tag', type: 'Text', props: { text: 'none' }, bind: { text: 'item' } }
    expect(texts(draw(repeat('briefing.tags', [tag]), { data: { ...briefing, tags: [0, ''] } }))).toEqual(['0'])
  })

  it('reads the innermost Repeat’s item, and the kit’s sources beside it', () => {
    const tags = { id: 'tags', type: 'Repeat', bind: { items: 'item.tags' }, children: [text('tag', 'item')] }
    const root = { id: 'card', type: 'Stack', children: [text('heading', 'briefing.title'), repeat('briefing.stories', [tags])] }
    expect(texts(draw(root))).toEqual(['Your morning briefing', 'transport', 'city', 'planning'])
  })

  it('hands an action its own item’s value', async () => {
    const open = vi.fn()
    const using = createKit({ sources: [briefingSource, { id: 'actions', fields: { open: { type: 'action' } }, setup: () => ({ open }) }] })
    const button = { id: 'open', type: 'Button', bind: { label: 'item.title' }, on: { click: { action: 'actions.open', arg: 'item.id' } } }
    await draw(repeat('briefing.stories', [button]), { using })
      .findAll('button')[1]!
      .trigger('click')
    expect(open).toHaveBeenCalledWith('b')
  })

  it('sets the kit’s sources up once for the widget, however many items read them', () => {
    const setup = vi.fn(() => ({ title: 'Shared' }))
    const using = createKit({ sources: [briefingSource, { id: 'edition', setup }] })
    draw(repeat('briefing.tags', [text('edition', 'edition.title')]), { using })
    expect(setup).toHaveBeenCalledTimes(1)
  })
})

describe('the names a Repeat gives', () => {
  it('are kept from the kit’s sources: no source can be item or repeat', () => {
    expect(() => createKit({ sources: [{ id: 'item', setup: () => ({}) }] })).toThrow('"item" is the current item of a Repeat')
    expect(() => createKit({ sources: [{ id: 'repeat', setup: () => ({}) }] })).toThrow('"repeat" is where the current item sits in its Repeat')
  })
})
