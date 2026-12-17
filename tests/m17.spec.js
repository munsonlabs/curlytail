import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createKit, Widget } from '@curlytail/core'
import { admit, admitLayout, atBreakpoint, FORMATS, placeItems, resolveLayout, validateLayout } from '@curlytail/core/editing'
import { pickLayout, SCREENS } from '@curlytail/core/layout'
import { duplicateNode, removeNode } from '@curlytail/inspector'

const kit = createKit({ sources: [{ id: 'story', setup: ({ data }) => ({ isBreaking: data.value.isBreaking }) }] })

const drawn = (definition, data = {}) => mount(Widget, { props: { kit, definition, data } })
const nodeIn = (wrapper, id) => wrapper.find(`[data-node-id="${id}"]`)

const headline = {
  id: 'headline',
  root: {
    id: 'title',
    type: 'Text',
    props: { text: 'Rail strike called off' },
    style: { color: 'black', background: 'url(https://example.com/tracker.png)' },
    styleWhen: [
      { if: 'story.isBreaking', style: { color: 'crimson', 'font-weight': '700' } },
      { if: '!story.isBreaking', style: { color: 'grey' } },
    ],
    hover: { background: 'lavender', width: '200px' },
  },
}

describe("milestone 17: a node's look", () => {
  it('draws its style, and each styleWhen whose test holds over it, later over earlier', () => {
    const calm = nodeIn(drawn(headline, { isBreaking: false }), 'title').element.style
    expect(calm.color).toBe('grey')
    const breaking = nodeIn(drawn(headline, { isBreaking: true }), 'title').element.style
    expect(breaking.color).toBe('crimson')
    expect(breaking.fontWeight).toBe('700')
  })

  it('never draws a value that would load something', () => {
    expect(nodeIn(drawn(headline), 'title').element.style.background).toBe('')
  })

  it('hands hover to CSS as a class and a custom property, for the properties a state may change', () => {
    const title = nodeIn(drawn(headline), 'title')
    expect(title.classes()).toEqual(expect.arrayContaining(['w-hover-background', 'w-stateful']))
    expect(title.classes()).not.toContain('w-hover-width')
    expect(title.element.style.getPropertyValue('--ws-hover-background')).toBe('lavender')
  })

  it('leaves a plain node with no class or style of its own', () => {
    const plain = drawn({ id: 'plain', root: { id: 'words', type: 'Text', props: { text: 'Hi' } } })
    expect(nodeIn(plain, 'words').attributes('style')).toBeUndefined()
    expect(nodeIn(plain, 'words').attributes('class') ?? '').not.toMatch(/w-hover|w-stateful/)
  })
})

describe("milestone 17: a widget's own state", () => {
  const more = {
    id: 'more',
    state: { open: false },
    root: {
      id: 'box',
      type: 'Stack',
      children: [
        { id: 'toggle', type: 'Button', props: { label: 'More' }, on: { click: 'state.toggle.open' } },
        { id: 'details', type: 'Text', if: 'state.open', props: { text: 'Details' } },
      ],
    },
  }

  it('starts as the definition says, and state.toggle flips it for that widget alone', async () => {
    const one = drawn(more)
    const two = drawn(more)
    expect(nodeIn(one, 'details').exists()).toBe(false)
    await nodeIn(one, 'toggle').trigger('click')
    expect(nodeIn(one, 'details').exists()).toBe(true)
    expect(nodeIn(two, 'details').exists()).toBe(false)
    await nodeIn(one, 'toggle').trigger('click')
    expect(nodeIn(one, 'details').exists()).toBe(false)
  })
})

const items = [
  { id: 's1', type: 'story' },
  { id: 'v1', type: 'video' },
  { id: 's2', type: 'story' },
  { id: 's3', type: 'story' },
  { id: 'v2', type: 'video' },
  { id: 's4', type: 'story' },
]
const widgets = [
  { id: 'video-card', match: [{ path: 'type', op: 'equals', value: 'video' }] },
  { id: 'story-card', match: [{ path: 'type', op: 'equals', value: 'story' }] },
]
const ids = (placement) => placement.items.map((item) => item.id)
const bySlot = (placements) => placements.map((placement) => [placement.slot.id, ids(placement)])

describe('milestone 17: placing items', () => {
  it('fills slots top to bottom, each from what’s left, every item placed once', () => {
    const layout = { sections: [{ slots: [{ id: 'lead' }, { id: 'pair', fill: { take: 2 } }] }, { slots: [{ id: 'more', fill: { take: 9 } }] }] }
    expect(bySlot(placeItems(layout, items))).toEqual([
      ['lead', ['s1']],
      ['pair', ['v1', 's2']],
      ['more', ['s3', 'v2', 's4']],
    ])
  })

  it('repeats a section while items last, or as many times as it says', () => {
    const forever = { sections: [{ repeat: true, slots: [{ id: 'row', fill: { take: 2 } }] }] }
    expect(placeItems(forever, items).map((placement) => [placement.pass, ids(placement)])).toEqual([
      [0, ['s1', 'v1']],
      [1, ['s2', 's3']],
      [2, ['v2', 's4']],
    ])
    const twice = { sections: [{ repeat: 2, slots: [{ id: 'row', fill: { take: 2 } }] }] }
    expect(placeItems(twice, items)).toHaveLength(2)
  })

  it('gives a slot only the items its where holds for, or its widgets draw, or the one it pins', () => {
    const layout = {
      sections: [
        {
          slots: [
            { id: 'pinned', pin: 's3' },
            { id: 'videos', fill: { take: 5, widgets: [{ widget: 'video-card' }] } },
            { id: 'first-story', fill: { where: [{ path: 'type', op: 'equals', value: 'story' }] } },
          ],
        },
      ],
    }
    expect(bySlot(placeItems(layout, items, { definitions: widgets }))).toEqual([
      ['pinned', ['s3']],
      ['videos', ['v1', 'v2']],
      ['first-story', ['s1']],
    ])
  })

  it('gives an item of a full-width widget a row of its own, splitting its slot around it', () => {
    const layout = { widths: { 'video-card': 'full' }, sections: [{ slots: [{ id: 'grid', fill: { take: 3 } }] }] }
    const placed = placeItems(layout, items, { definitions: widgets })
    expect(placed.map((placement) => [ids(placement), !!placement.full])).toEqual([
      [['s1'], false],
      [['v1'], true],
      [['s2', 's3'], false],
    ])
  })
})

describe('milestone 17: screens and picking a layout', () => {
  const reading = (context) => (path) => path.split('.').reduce((value, key) => value?.[key], context)

  it('has a phone, a tablet and a desktop, and reads a value at a breakpoint from the nearest smaller one given', () => {
    expect(SCREENS.map((screen) => screen.breakpoint)).toEqual(['sm', 'md', 'lg'])
    expect(atBreakpoint({ sm: 12, lg: 4 }, 'md')).toBe(12)
    expect(atBreakpoint({ sm: 12, lg: 4 }, 'lg')).toBe(4)
    expect(atBreakpoint(undefined, 'lg', 12)).toBe(12)
  })

  it('picks the first layout whose match holds on the app’s context, one with none taking every page', () => {
    const layouts = [
      { id: 'sport', match: [{ path: 'page.section', op: 'equals', value: 'sport' }], sections: [] },
      { id: 'everything', sections: [] },
      { id: 'never', match: [{ path: 'page.section', op: 'equals', value: 'news' }], sections: [] },
    ]
    expect(pickLayout(layouts, reading({ page: { section: 'sport' } })).id).toBe('sport')
    expect(pickLayout(layouts, reading({ page: { section: 'news' } })).id).toBe('everything')
    expect(pickLayout([], reading({}))).toBeUndefined()
  })

  it('draws the variant whose rule holds, or the one pinned: its slots overridden, hidden or reordered', () => {
    const layout = {
      sections: [{ slots: [{ id: 'lead', span: { sm: 12 } }, { id: 'side' }, { id: 'ad' }] }],
      variants: [
        {
          id: 'signed-in',
          when: { if: 'user.signedIn' },
          overrides: { lead: { span: { sm: 6 } }, ad: { hidden: true } },
          order: ['side', 'lead'],
        },
        { id: 'pinned-only', overrides: { side: { hidden: true } } },
      ],
    }
    const signedIn = resolveLayout(layout, reading({ user: { signedIn: true } }))
    expect(signedIn.variant).toBe('signed-in')
    expect(signedIn.layout.sections[0].slots.map((slot) => [slot.id, slot.span?.sm])).toEqual([
      ['side', undefined],
      ['lead', 6],
    ])
    expect(resolveLayout(layout, reading({})).variant).toBe('base')
    expect(resolveLayout(layout, reading({}), 'pinned-only').layout.sections[0].slots.map((slot) => slot.id)).toEqual(['lead', 'ad'])
    expect(layout.sections[0].slots[0].span.sm).toBe(12)
  })

  it('says what’s wrong with a layout, each at its slot, without throwing', () => {
    const layout = {
      version: FORMATS.layout.write,
      sections: [{ slots: [{ id: 'lead', pin: 's1', span: { lg: 13 } }, { id: 'side', pin: 's1', fill: { widgets: [{ widget: 'gallery' }] } }] }],
    }
    const problems = validateLayout(kit, layout, { definitions: widgets })
    expect(problems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ slot: 'lead', message: 'Span at lg must be 1 to 12' }),
        expect.objectContaining({ slot: 'side', message: 'Unknown widget "gallery"' }),
        expect.objectContaining({ slot: 'side', message: 'Item "s1" is pinned in "lead" already' }),
      ]),
    )
    expect(validateLayout(kit, { version: FORMATS.layout.write, sections: [{ slots: [{ id: 'lead' }] }] })).toEqual([])
  })
})

describe('milestone 17: JSON brought in', () => {
  const pasted = { id: 'quote', root: { id: 'words', type: 'Text', props: { text: 'Hi' } } }

  it('reads a widget that says no version as the first, brings it up to the version written, and says so', () => {
    const { definition, changes, problems } = admit(kit, pasted)
    expect(definition.version).toBe(FORMATS.definition.write)
    expect(changes[0]).toMatch(/^It said no version: read as version \d+$/)
    expect(problems).toEqual([])
    expect(pasted.version).toBeUndefined()
  })

  it('hands back its problems with it, none when asked not to check, and refuses what isn’t a widget in a sentence', () => {
    const unknown = { ...pasted, root: { id: 'words', type: 'Marquee' } }
    expect(admit(kit, unknown).problems.length).toBeGreaterThan(0)
    expect(admit(kit, unknown, { check: false }).problems).toEqual([])
    expect(admit(kit, ['not', 'a', 'widget']).problems).toEqual([{ message: 'Not a widget: a widget needs a root' }])
  })

  it('brings a layout in the same way', () => {
    const { layout, changes, problems } = admitLayout(kit, { id: 'home', sections: [{ slots: [{ id: 'lead' }] }] })
    expect(layout.version).toBe(FORMATS.layout.write)
    expect(changes[0]).toMatch(/^It said no version: read as version \d+$/)
    expect(problems).toEqual([])
    expect(admitLayout(kit, { id: 'home' }).problems).toEqual([{ message: 'Not a layout: a layout needs sections' }])
  })
})

describe("milestone 17: the inspector's model", () => {
  const card = {
    id: 'card',
    root: {
      id: 'root',
      type: 'Stack',
      children: [
        { id: 'title', type: 'Text' },
        { id: 'footer', type: 'Stack', children: [{ id: 'save', type: 'Button' }] },
      ],
    },
    variants: [{ id: 'compact', overrides: { save: { props: { label: 'Keep' } }, title: { props: { text: 'Short' } } } }],
  }
  const childIds = (definition) => definition.root.children.map((child) => child.id)

  it('duplicates a node beside itself with a new id for every node in it', () => {
    const before = structuredClone(card)
    const { definition, id } = duplicateNode(card, 'footer')
    expect(childIds(definition)).toEqual(['title', 'footer', id])
    const twin = definition.root.children[2]
    expect([twin.id, twin.children[0].id]).toEqual(['footer-2', 'save-2'])
    expect(card).toEqual(before)
  })

  it('removes a node with what’s in it, and every variant’s overrides of them', () => {
    const removed = removeNode(card, 'footer')
    expect(childIds(removed)).toEqual(['title'])
    expect(removed.variants[0].overrides).toEqual({ title: { props: { text: 'Short' } } })
    expect(removeNode(card, 'root')).toBe(card)
  })
})
