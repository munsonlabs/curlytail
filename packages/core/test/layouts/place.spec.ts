import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { defineComponent, h, onScopeDispose, shallowRef } from 'vue'
import { createKit } from '@curlytail/core'
import type { Definition, FillWidget, ItemReader, LayoutDefinition, LayoutSlot, PlaceOptions } from '@curlytail/core'
import { allSlots, drawnByFill, placeItems, sectionsOf, suitsVariant, useItemReader, variantRule, widgetsNamedIn } from '@curlytail/core/editing'
import { Layout } from '@curlytail/core/layout'

interface Story {
  id: string
  breaking?: boolean
  type?: string
  classes?: string[]
}

type Sections = Pick<LayoutDefinition, 'sections' | 'widths'>

const stories: Story[] = [{ id: 'a', breaking: true }, { id: 'b', type: 'quote' }, { id: 'c' }, { id: 'd' }, { id: 'e' }]

const widget = (id: string, more: Partial<Definition> = {}): Definition => ({ version: 2, id, root: { id: 'root', type: 'Text' }, ...more })
const isType = (value: string) => [{ path: 'type', op: 'equals' as const, value }]

const placed = (layout: Sections, options?: PlaceOptions, items: Story[] = stories) =>
  placeItems(layout, items, options).map(
    (cell) => `${cell.slot.id}${cell.pass ?? ''}${cell.full ? '!' : ''}:${cell.items.map((story) => story.id).join('')}`,
  )

const oneSection = (...slots: LayoutSlot[]): Sections => ({ sections: [{ slots }] })

describe('placing items', () => {
  it('fills slots top to bottom, each from what’s left, each item placed once', () => {
    const layout = oneSection(
      { id: 'lead', fill: { where: [{ path: 'breaking', op: 'equals', value: true }] } },
      { id: 'quote', fill: { where: isType('quote') } },
      { id: 'pair', fill: { take: 2 } },
    )
    expect(placed(layout)).toEqual(['lead:a', 'quote:b', 'pair:cd'])
  })

  it('fills sections top to bottom, a later one taking what an earlier left', () => {
    const layout: Sections = { sections: [{ slots: [{ id: 'top', fill: { take: 2 } }] }, { slots: [{ id: 'rest', fill: { take: 9 } }] }] }
    expect(placed(layout)).toEqual(['top:ab', 'rest:cde'])
    expect(sectionsOf(layout)).toHaveLength(2)
    expect(allSlots(layout).map((slot) => slot.id)).toEqual(['top', 'rest'])
  })

  it('names each widget its slots pin, and those their fills pick between, once each', () => {
    const layout: Sections = {
      sections: [
        {
          slots: [
            { id: 'lead', widget: 'lead-card' },
            { id: 'more', fill: { widgets: [{ widget: 'story-card' }, { widget: 'quote-card' }] } },
          ],
        },
        { slots: [{ id: 'rest', widget: 'story-card' }] },
      ],
    }
    expect(widgetsNamedIn(layout)).toEqual(['lead-card', 'story-card', 'quote-card'])
  })

  it('takes only the items one of its widgets draws, when it names some, with what its where takes', () => {
    const definitions = [
      widget('breaking-card', { match: [{ path: 'breaking', op: 'equals', value: true }] }),
      widget('quote-card', { match: isType('quote') }),
      widget('story-card'),
    ]
    const layout = oneSection(
      { id: 'quotes', fill: { widgets: [{ widget: 'quote-card' }] } },
      { id: 'either', fill: { take: 2, widgets: [{ widget: 'story-card' }, { widget: 'breaking-card' }] } },
      { id: 'any' },
    )
    expect(placed(layout, { definitions })).toEqual(['quotes:b', 'either:ac', 'any:d'])
    expect(placed(layout)).toEqual(['any:a'])
  })

  it('says whether a fill’s widgets let it take an item: any at all, when it names none', () => {
    const definitions = [widget('quote-card', { match: isType('quote') }), widget('story-card')]
    expect(stories.filter(drawnByFill({ widgets: [{ widget: 'quote-card' }] }, definitions)).map((story) => story.id)).toEqual(['b'])
    expect(stories.filter(drawnByFill({ take: 2 }, definitions))).toHaveLength(stories.length)
  })

  it('takes, with only, just the items its variant’s own rule suits, not all its widget draws', () => {
    const items: Story[] = [
      { id: 'big', classes: ['large'] },
      { id: 'plain', classes: [] },
      { id: 'big-too', classes: ['huge'] },
    ]
    const large = {
      any: [
        { path: 'classes', op: 'includes' as const, value: 'large' },
        { path: 'classes', op: 'includes' as const, value: 'huge' },
      ],
    }
    const definitions = [
      widget('story-card', {
        variants: [
          { id: 'large', when: { if: large } },
          { id: 'wide', when: { minWidth: 460 } },
        ],
      }),
    ]
    const layout = (entry: FillWidget) => oneSection({ id: 'lead', fill: { take: 3, widgets: [entry] } }, { id: 'rest', fill: { take: 3 } })
    expect(placed(layout({ widget: 'story-card', variant: 'large' }), { definitions }, items)).toEqual(['lead:bigplainbig-too'])
    expect(placed(layout({ widget: 'story-card', variant: 'large', only: true }), { definitions }, items)).toEqual(['lead:bigbig-too', 'rest:plain'])
    expect(variantRule({ widget: 'story-card', variant: 'large' }, definitions)).toEqual(large)
    expect(suitsVariant(items[0], { widget: 'story-card', variant: 'wide', only: true }, definitions)).toBe(false)
  })

  it('draws an item in the variant its slot names for its widget, else the slot’s own', () => {
    const variants = [{ id: 'wide' }, { id: 'compact' }]
    const definitions = [widget('quote-card', { match: isType('quote'), variants }), widget('story-card', { variants })]
    const mixed: LayoutSlot = {
      id: 'mixed',
      variant: 'compact',
      fill: { take: 2, widgets: [{ widget: 'quote-card', variant: 'wide' }, { widget: 'story-card' }] },
    }
    const layout: LayoutDefinition = { version: 1, id: 'front', sections: [{ slots: [mixed, { id: 'plain' }] }] }
    const drawn = mount(Layout, { props: { kit: createKit(), layout, items: stories.slice(1, 4), definitions } })
    expect(drawn.findAll('[data-widget]').map((root) => root.attributes('data-variant'))).toEqual(['wide', 'compact', 'base'])
  })

  it('takes a pinned item by its id, wherever it is', () => {
    expect(placed(oneSection({ id: 'top', pin: 'd' }, { id: 'next' }))).toEqual(['top:d', 'next:a'])
  })

  it('goes round a repeating section until the items run out, or as many times as it says', () => {
    const repeating = (repeat: true | number): Sections => ({ sections: [{ repeat, slots: [{ id: 'one' }, { id: 'two' }] }] })
    expect(placed(repeating(true))).toEqual(['one0:a', 'two0:b', 'one1:c', 'two1:d', 'one2:e'])
    expect(placed(repeating(1))).toEqual(['one0:a', 'two0:b'])
  })

  it('takes a repeating section’s items in their order, a slot left short where the next item isn’t one it takes', () => {
    const stream: Sections = { sections: [{ repeat: true, slots: [{ id: 'main' }, { id: 'quote', fill: { where: isType('quote') } }] }] }
    const [a, b, c, d] = stories
    expect(placed(stream, undefined, [a!, c!, b!, d!])).toEqual(['main0:a', 'main1:c', 'quote1:b', 'main2:d'])
  })

  it('places a page appended to the items after every item already placed, each keeping its slot and pass', () => {
    const stream: Sections = {
      sections: [
        { slots: [{ id: 'lead', fill: { where: [{ path: 'breaking', op: 'equals', value: true }] } }] },
        { repeat: true, slots: [{ id: 'main' }, { id: 'quote', fill: { take: 2, where: isType('quote') } }] },
      ],
    }
    const nextPage: Story[] = [{ id: 'q1', type: 'quote' }, { id: 'f' }, { id: 'q2', type: 'quote' }, { id: 'q3', type: 'quote' }]
    const first = placed(stream, undefined, stories)
    const both = placed(stream, undefined, [...stories, ...nextPage])
    expect(first).toEqual(['lead:a', 'main0:b', 'main1:c', 'main2:d', 'main3:e'])
    expect(both).toEqual([...first, 'quote3:q1', 'main4:f', 'quote4:q2q3'])
  })

  it('leaves out a slot that took nothing, unless an editor asks to see it', () => {
    const layout = oneSection({ id: 'none', fill: { where: isType('video') } }, { id: 'any' })
    expect(placed(layout)).toEqual(['any:a'])
    expect(placed(layout, { showEmpty: true })).toEqual(['none:', 'any:a'])
  })
})

describe('placing items with widths', () => {
  const definitions = [widget('advert', { match: isType('ad') }), widget('story')]
  const feed: Story[] = [{ id: 'a' }, { id: 'ad1', type: 'ad' }, { id: 'b' }, { id: 'c' }, { id: 'ad2', type: 'ad' }, { id: 'd' }]
  const repeating: Sections = { widths: { advert: 'full' }, sections: [{ repeat: true, slots: [{ id: 'card', fill: { take: 2 } }] }] }

  it('gives an item whose widget is full width a row of its own where it falls, not counted in what its slot takes', () => {
    expect(placed(repeating, { definitions }, feed)).toEqual(['card0:a', 'card0!:ad1', 'card0:b', 'card1:c', 'card1!:ad2', 'card1:d'])
  })

  it('numbers the parts a slot is split into, so each is a cell of its own', () => {
    const firstPass = placeItems(repeating, feed, { definitions }).filter((cell) => cell.pass === 0)
    expect(firstPass.map((cell) => cell.part)).toEqual([0, 1, 2])
  })

  it('places as before without widths, or where the slot doesn’t take the item', () => {
    const plain: Sections = { sections: [{ repeat: true, slots: [{ id: 'card', fill: { take: 2 } }] }] }
    expect(placed(plain, { definitions }, feed)).toEqual(['card0:aad1', 'card1:bc', 'card2:ad2d'])
    const storiesOnly: Sections = {
      widths: { advert: 'full' },
      sections: [
        {
          slots: [
            { id: 'stories', fill: { take: 4, widgets: [{ widget: 'story' }] } },
            { id: 'ads', fill: { take: 2 } },
          ],
        },
      ],
    }
    expect(placed(storiesOnly, { definitions }, feed)).toEqual(['stories:abcd', 'ads!:ad1', 'ads!:ad2'])
  })

  it('knows a full-width item only by the widget that draws it: with none known, it’s placed as any item', () => {
    expect(placed(repeating, { definitions: [] }, feed)).toEqual(['card0:aad1', 'card1:bc', 'card2:ad2d'])
  })

  it('packs cells into gaps only where a layout has no widths that are full', () => {
    const flowOf = (widths?: LayoutDefinition['widths']) => {
      const layout: LayoutDefinition = { version: 1, id: 'front', ...repeating, widths }
      return (mount(Layout, { props: { kit: createKit(), layout, items: [] } }).get('.w-layout').element as HTMLElement).style.gridAutoFlow
    }
    expect([flowOf(repeating.widths), flowOf(), flowOf({})]).toEqual(['row', '', ''])
  })
})

describe('reading an item through the kit’s sources', () => {
  it('reads it as its widget would, before it’s drawn, so a slot can take by what a source makes of it', () => {
    const kit = createKit({
      sources: [
        {
          id: 'story',
          setup: ({ data, context }) => ({
            ...(data.value as Story),
            large: (data.value as Story).classes?.includes((context as { size: string }).size),
          }),
        },
      ],
    })
    const items: Story[] = [
      { id: 'plain', classes: [] },
      { id: 'big', classes: ['large'] },
    ]
    let readItem: ItemReader | undefined
    mount(
      defineComponent(() => {
        readItem = useItemReader(kit, items, { size: 'large' })
        return () => h('div')
      }),
    )
    const definitions = [widget('story-card', { variants: [{ id: 'large', when: { if: 'story.large' } }] })]
    const layout = oneSection({ id: 'lead', fill: { widgets: [{ widget: 'story-card', variant: 'large', only: true }] } }, { id: 'rest' })
    expect(placed(layout, { definitions, readItem }, items)).toEqual(['lead:big', 'rest:plain'])
    expect(readItem!(items[1])('story.large')).toBe(true)
  })

  it('sets an item’s sources up once however often it’s read, a value that isn’t an object too', () => {
    let setUps = 0
    const counting = createKit({ sources: [{ id: 'story', setup: ({ data }) => (setUps++, { title: data.value }) }] })
    let readItem: ItemReader | undefined
    mount(
      defineComponent(() => {
        readItem = useItemReader(counting, ['Headline'])
        return () => h('div')
      }),
    )
    for (let read = 0; read < 3; read++) expect(readItem!('Headline')('story.title')).toBe('Headline')
    expect(setUps).toBe(1)
  })

  it('stops the sources of items it’s no longer given, as a feed fetched again gives new ones', async () => {
    let stopped = 0
    const counting = createKit({
      sources: [{ id: 'story', setup: ({ data }) => (onScopeDispose(() => stopped++), { title: (data.value as Story).id }) }],
    })
    const items = shallowRef<Story[]>([{ id: 'first' }, { id: 'second' }])
    let readItem: ItemReader | undefined
    mount(
      defineComponent(() => {
        readItem = useItemReader(counting, items)
        return () => h('div')
      }),
    )
    for (const item of items.value) readItem!(item)('story.title')
    items.value = [{ id: 'first' }, { id: 'second' }]
    expect(readItem!(items.value[0])('story.title')).toBe('first')
    expect(stopped).toBe(2)
  })
})
