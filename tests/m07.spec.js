import { describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import { mount } from '@vue/test-utils'
import { builtinBlocks, createKit, Widget } from '@curlytail/core'
import { slotAccepts, slotNames } from '@curlytail/core/editing'

const briefing = {
  title: 'Your morning briefing',
  items: [
    { id: 'a', title: 'Rail strike off', tags: ['transport'] },
    { id: 'b', title: 'Harbour scheme approved', tags: ['city', 'planning'] },
    { id: 'c', title: 'Sun all week', tags: [] },
  ],
}

function storyKit() {
  const open = vi.fn()
  const kit = createKit({
    sources: [
      {
        id: 'story',
        fields: { title: { type: 'string' }, items: { type: 'list', item: { type: 'object', fields: { title: { type: 'string' } } } } },
        setup: ({ data }) => ({ title: computed(() => data.value.title), items: computed(() => data.value.items ?? []) }),
      },
      { id: 'actions', fields: { open: { type: 'action' } }, setup: () => ({ open }) },
    ],
  })
  return { kit, open }
}

const draw = (root, kit = storyKit().kit) => mount(Widget, { props: { kit, definition: { id: 'w', root }, data: briefing } })
const texts = (wrapper) => wrapper.findAll('p').map((p) => p.text())
const repeat = (children, props = {}) => ({ id: 'list', type: 'Repeat', props, bind: { items: 'story.items' }, children })

describe('milestone 7: Repeat', () => {
  it('draws its children once for each item, each reading its own item', () => {
    expect(texts(draw(repeat([{ id: 't', type: 'Text', bind: { text: 'item.title' } }])))).toEqual([
      'Rail strike off',
      'Harbour scheme approved',
      'Sun all week',
    ])
  })

  it('says where each item sits under repeat: its number, first, last and the count', () => {
    const children = [
      { id: 'n', type: 'Text', bind: { text: 'repeat.number' } },
      { id: 'first', type: 'Text', if: 'repeat.first', props: { text: 'first' } },
      { id: 'last', type: 'Text', if: 'repeat.last', props: { text: 'last' } },
      { id: 'of', type: 'Text', bind: { text: 'repeat.count' } },
    ]
    expect(texts(draw(repeat(children)))).toEqual(['1', 'first', '3', '2', '3', '3', 'last', '3'])
  })

  it('draws no more than its limit', () => {
    expect(texts(draw(repeat([{ id: 't', type: 'Text', bind: { text: 'item.title' } }], { limit: 2 })))).toHaveLength(2)
  })

  it("reads the innermost Repeat's item, and the kit's sources beside it", () => {
    const tags = { id: 'tags', type: 'Repeat', bind: { items: 'item.tags' }, children: [{ id: 'tag', type: 'Text', bind: { text: 'item' } }] }
    const heading = { id: 'h', type: 'Text', bind: { text: 'story.title' } }
    expect(texts(draw({ id: 'card', type: 'Stack', children: [heading, repeat([tags])] }))).toEqual([
      'Your morning briefing',
      'transport',
      'city',
      'planning',
    ])
  })

  it("hands an action its own item's value", async () => {
    const { kit, open } = storyKit()
    const button = { id: 'open', type: 'Button', bind: { label: 'item.title' }, on: { click: { action: 'actions.open', arg: 'item.id' } } }
    await draw(repeat([button]), kit).findAll('button')[1].trigger('click')
    expect(open).toHaveBeenCalledWith('b')
  })

  it('keeps "repeat" from the kit\'s sources, as "item" is', () => {
    expect(() => createKit({ sources: [{ id: 'repeat', setup: () => ({}) }] })).toThrow('"repeat" is where the current item sits in its Repeat')
  })
})

describe('milestone 7: slots', () => {
  it('puts each child in the slot it names, and the rest in the default one', () => {
    const card = {
      id: 'card',
      type: 'Card',
      children: [
        { id: 'title', type: 'Text', props: { text: 'Body' } },
        { id: 'time', type: 'Text', slot: 'footer', props: { text: 'Footer' } },
        { id: 'section', type: 'Text', slot: 'header', props: { text: 'Header' } },
      ],
    }
    const wrapper = draw(card)
    expect(texts(wrapper)).toEqual(['Header', 'Body', 'Footer'])
    expect(wrapper.get('.w-card-footer').text()).toBe('Footer')
  })

  it("names a block's slots, not its default, and says what each takes", () => {
    const rail = { slots: { default: {}, actions: { accepts: ['Button'] } } }
    expect(slotNames(builtinBlocks.Card)).toEqual(['header', 'media', 'footer'])
    expect(slotNames(rail)).toEqual(['actions'])
    expect(slotAccepts(rail, 'actions', 'Button')).toBe(true)
    expect(slotAccepts(rail, 'actions', 'Text')).toBe(false)
    expect(slotAccepts(rail, undefined, 'Text')).toBe(true)
  })
})
