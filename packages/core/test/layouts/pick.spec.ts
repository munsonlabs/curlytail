import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { defineComponent, h, onScopeDispose, ref } from 'vue'
import { createKit, defineContextSource } from '@curlytail/core'
import type { Definition, LayoutDefinition, LayoutSection } from '@curlytail/core'
import { resolveLayout, shadowedLayouts, validateLayout } from '@curlytail/core/editing'
import { pickLayout, useContextReader } from '@curlytail/core/layout'

interface App {
  edition?: string
  isSavedList?: boolean
  isActive?: boolean
  subscriber?: boolean
}

const kit = createKit({
  sources: [
    defineContextSource({
      fields: { edition: { type: 'string' }, isSavedList: { type: 'boolean' }, isActive: { type: 'boolean' }, subscriber: { type: 'boolean' } },
    }),
    { id: 'story', fields: { type: { type: 'string' } }, setup: ({ data }) => (data.value as { type?: string } | undefined) ?? {} },
  ],
})

const reading =
  (app: App) =>
  (path: string): unknown =>
    app[path.replace(/^app\./, '') as keyof App]

const sections: LayoutSection[] = [{ slots: [{ id: 'lead' }] }]
const saved: LayoutDefinition = { version: 1, id: 'saved', match: [{ path: 'app.isSavedList', op: 'equals', value: true }], sections }
const us: LayoutDefinition = { version: 1, id: 'us', match: [{ path: 'app.edition', op: 'equals', value: 'us' }, 'app.isActive'], sections }
const home: LayoutDefinition = { version: 1, id: 'home', sections }

describe('which layout a page gets', () => {
  it('is the first whose match holds, every test of it, one with none taking every page', () => {
    expect(pickLayout([saved, us, home], reading({ isSavedList: true }))?.id).toBe('saved')
    expect(pickLayout([saved, us, home], reading({ edition: 'us', isActive: true }))?.id).toBe('us')
    expect(pickLayout([saved, us, home], reading({ edition: 'us' }))?.id).toBe('home')
    expect(pickLayout([saved], reading({}))).toBeUndefined()
    expect(pickLayout(undefined, reading({}))).toBeUndefined()
  })

  it('is never one an earlier layout always beats', () => {
    expect([...shadowedLayouts([saved, us, home])]).toEqual([])
    expect([...shadowedLayouts([home, saved, us])].map(([id, earlier]) => [id, earlier.id])).toEqual([
      ['saved', 'home'],
      ['us', 'home'],
    ])
  })

  it('is matched on the app’s context, read through the kit’s context sources alone', () => {
    const app = ref<App>({ edition: 'us', isActive: true })
    let picked: (() => string | undefined) | undefined
    mount(
      defineComponent(() => {
        const read = useContextReader(kit, app)
        picked = () => pickLayout([saved, us, home], read)?.id
        return () => h('div')
      }),
    )
    expect(picked!()).toBe('us')
    app.value = { isSavedList: true }
    expect(picked!()).toBe('saved')
  })

  it('stops the sources set up for a context once it changes, keeping only the latest', () => {
    let stopped = 0
    const counting = createKit({
      sources: [{ id: 'app', open: true, setup: ({ context }) => (onScopeDispose(() => stopped++), context) }],
    })
    const app = ref<App>({ edition: 'us' })
    let read: ((path: string) => unknown) | undefined
    mount(
      defineComponent(() => {
        read = useContextReader(counting, app)
        return () => h('div')
      }),
    )
    for (const edition of ['uk', 'au', 'ca']) {
      expect(read!('app.edition')).toBe(app.value.edition)
      app.value = { edition }
    }
    expect([read!('app.edition'), stopped]).toEqual(['ca', 3])
  })

  it('never sets up an item’s source with no item: a rule reading one reads nothing', () => {
    let read: ((path: string) => unknown) | undefined
    mount(
      defineComponent(() => {
        read = useContextReader(kit, { edition: 'us', type: 'opinion' })
        return () => h('div')
      }),
    )
    expect(read!('app.edition')).toBe('us')
    expect(read!('app.undeclared')).toBeUndefined()
    expect(read!('story.type')).toBeUndefined()
  })
})

describe('a layout’s variants', () => {
  const layout: LayoutDefinition = {
    version: 1,
    id: 'home',
    sections: [
      { id: 'top', style: { background: 'white' }, slots: [{ id: 'lead', span: { lg: 8 } }, { id: 'side' }, { id: 'extra', hidden: true }] },
    ],
    variants: [
      {
        id: 'sub',
        when: { if: 'app.subscriber' },
        overrides: { lead: { span: { lg: 12 } }, extra: { hidden: false }, top: { style: { background: 'black' } } },
        order: ['side', 'lead'],
      },
      { id: 'pinned-only', overrides: { lead: { span: { lg: 4 } } } },
    ],
  }
  const slotIds = (layout: LayoutDefinition) => layout.sections[0]!.slots.map((slot) => slot.id)

  it('leave the base, hidden slots out, when no rule holds, and a variant with no rule only when pinned', () => {
    const resolved = resolveLayout(layout, reading({ subscriber: false }))
    expect(resolved.variant).toBe('base')
    expect(slotIds(resolved.layout)).toEqual(['lead', 'side'])
    expect(resolveLayout(layout, reading({}), 'pinned-only').layout.sections[0]!.slots[0]!.span).toEqual({ lg: 4 })
  })

  it('put the first whose rule holds over it: its slots’ fields, its order within each section, and a section’s style', () => {
    const resolved = resolveLayout(layout, reading({ subscriber: true }))
    expect(resolved.variant).toBe('sub')
    expect(slotIds(resolved.layout)).toEqual(['side', 'lead', 'extra'])
    expect(resolved.layout.sections[0]!.slots[1]!.span).toEqual({ lg: 12 })
    expect(resolved.layout.sections[0]!.style).toEqual({ background: 'black' })
    expect(layout.sections[0]!.slots[0]!.span).toEqual({ lg: 8 })
  })

  it('draw one pinned whatever the rules say', () => {
    expect(resolveLayout(layout, reading({}), 'sub').variant).toBe('sub')
  })
})

describe('checking a layout', () => {
  const valid: LayoutDefinition = { version: 1, id: 'home', sections: [{ slots: [{ id: 'lead', span: { md: 12 } }] }] }
  const messages = (layout: unknown, definitions?: Definition[]) =>
    validateLayout(kit, layout as LayoutDefinition, { definitions }).map((problem) => problem.message)
  const withSlots = (...slots: unknown[]) => ({ ...valid, sections: [{ slots }] })

  it('finds nothing in a well-formed one', () => {
    expect(validateLayout(kit, valid)).toEqual([])
    expect(messages(saved)).toEqual([])
  })

  it('says a slot’s span is outside the columns, or at a breakpoint there isn’t', () => {
    expect(messages(withSlots({ id: 'lead', span: { md: 30 } }))).toEqual(['Span at md must be 1 to 12'])
    expect(messages(withSlots({ id: 'lead', span: { xl: 4 } }))).toEqual([
      'Unknown breakpoint "xl" (it\'s sm, md or lg: a phone, a tablet, a desktop)',
    ])
    expect(validateLayout(kit, withSlots({ id: 'lead', span: { md: 30 } }) as LayoutDefinition)[0]).toMatchObject({ slot: 'lead' })
  })

  it('says a widget it draws with isn’t one of the library’s, when it’s given them', () => {
    const story: Definition = { version: 2, id: 'story-card', root: { id: 'root', type: 'Text' } }
    const layout = withSlots({ id: 'lead', widget: 'story-card' }, { id: 'quotes', fill: { widgets: [{ widget: 'quote-card' }] } })
    expect(messages(layout, [story])).toEqual(['Unknown widget "quote-card"'])
    expect(messages(layout)).toEqual([])
  })

  it('says an item is pinned twice, or in a section that goes round', () => {
    expect(messages(withSlots({ id: 'top', pin: 'a1' }, { id: 'next', pin: 'a1' }))).toEqual(['Item "a1" is pinned in "top" already'])
    expect(messages({ ...valid, sections: [{ repeat: true, slots: [{ id: 'top', pin: 'a1' }] }] })).toEqual([
      "A slot in a repeating section can't pin an item",
    ])
  })

  it('says a section, slot or variant that isn’t an object, or a list that isn’t one, without throwing', () => {
    expect(messages(null)).toEqual(['A layout is an object: { "version", "id", "sections" }'])
    expect(messages({ ...valid, sections: [null] })).toEqual(['Section 1 is an object with its slots'])
    expect(messages({ ...valid, sections: [{ slots: 'lead' }] })).toEqual(["Section 1's slots are a list"])
    expect(messages({ ...valid, sections: [{ slots: [null] }] })).toEqual(["Section 1's slots are each an object with an id"])
    expect(messages(withSlots({ id: 'lead', fill: null }))).toEqual(['A slot\'s "fill" is { where, take, widgets }'])
    expect(messages({ ...valid, variants: [null] })).toEqual(['Each variant is an object with an id'])
    expect(messages({ ...valid, variants: [{ id: 'wide', overrides: { lead: null } }] })).toEqual([
      '"overrides" is an object of changes, by slot or section id',
    ])
    expect(messages({ ...valid, variants: [{ id: 'wide', order: 'lead' }] })).toEqual(['"order" is a list of slot ids'])
  })

  it('says what’s wrong with its version, its slots and its sections, without throwing', () => {
    expect(messages({ ...valid, version: 9 })[0]).toMatch(/Made with a newer Curlytail \(layout version 9\)/)
    expect(messages({ ...valid, version: 'one' })[0]).toMatch(/Unsupported layout version/)
    expect(messages({ ...valid, sections: [] })).toEqual(['A layout needs slots'])
    expect(messages({ ...valid, sections: 'lead' })).toEqual(['Sections must be a list'])
    expect(messages(withSlots({ id: 'lead' }, { id: 'lead' }))).toEqual(['Duplicate slot "lead"'])
    expect(messages(withSlots({ id: 'lead', fill: { take: 0 } }))).toEqual(['Fill takes 1 or more items'])
    expect(messages({ ...valid, sections: [{ repeat: 'often', slots: [{ id: 'a' }] }] })).toEqual([
      'Section 1 repeats true (while items last) or a whole number of times',
    ])
    expect(messages({ ...valid, widths: { advert: 'half' } })).toEqual([
      'Widths name widgets whose items take a row of their own, as { "<widget>": "full" }',
    ])
    for (const widgets of ['story-card', [{ widget: '' }], [{ widget: 'story-card', only: true }]])
      expect(messages(withSlots({ id: 'lead', fill: { widgets } }))[0]).toMatch(/^Fill widgets is a list/)
  })

  it('refuses a rule reading anything but the app’s context, in words', () => {
    expect(messages({ ...valid, match: [{ path: 'story.type', op: 'equals', value: 'opinion' }] })).toEqual([
      'Match: Rule "story.type" can only read the app\'s context (an open source, like app.*)',
    ])
    expect(messages({ ...valid, match: [{ any: ['app.isActive', '!story.type'] }] })).toEqual([
      'Match: Rule "!story.type" can only read the app\'s context (an open source, like app.*)',
    ])
    expect(messages({ ...valid, match: 'app.isActive' })).toEqual(['"match" is a list of tests on the app\'s context'])
  })

  it('warns of a path the context source doesn’t declare, which still reads', () => {
    expect(validateLayout(kit, { ...valid, match: [{ path: 'app.editon', op: 'equals', value: 'us' }] })).toEqual([
      { message: 'Match: "app.editon" isn\'t declared in the kit: check the spelling, or declare it', severity: 'warning' },
    ])
  })

  it('says what a variant’s rule reads and what it changes that isn’t there', () => {
    const variant = { id: 'v', when: { if: 'story.type' }, overrides: { ghost: { span: { lg: 4 } }, lead: { colour: 'red' } }, order: ['ghost'] }
    expect(validateLayout(kit, { ...valid, variants: [variant] } as LayoutDefinition)).toEqual([
      { variant: 'v', message: 'Rule "story.type" can only read the app\'s context (an open source, like app.*)' },
      { variant: 'v', message: 'Overrides "ghost", which isn\'t a slot or a section' },
      { variant: 'v', slot: 'lead', message: 'A slot\'s "colour" can\'t be overridden' },
      { variant: 'v', message: 'Orders "ghost", which isn\'t a slot' },
    ])
  })
})
