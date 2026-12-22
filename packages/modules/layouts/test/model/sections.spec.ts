import { describe, expect, it } from 'vite-plus/test'
import {
  addSection,
  addVariant,
  removeSectionStyle,
  removeVariant,
  sectionStyle,
  setFullWidth,
  setRepeat,
  setSectionStyle,
  setStack,
  withMatchTest,
} from '@curlytail/layouts'
import { layout } from './fixtures'

describe('a section’s band', () => {
  it('is set and taken out a property at a time, the band gone with the last', () => {
    let next = setSectionStyle(layout(), undefined, 1, 'background', 'var(--w-surface)')
    next = setSectionStyle(next, undefined, 1, 'padding', 'var(--w-space-6)')
    expect(next.sections[1]!.style).toEqual({ background: 'var(--w-surface)', padding: 'var(--w-space-6)' })
    next = setSectionStyle(next, undefined, 1, 'padding', '')
    expect(next.sections[1]!.style).toEqual({ background: 'var(--w-surface)' })
    expect(removeSectionStyle(next, undefined, 1).sections[1]!.style).toBeUndefined()
  })

  it('in a variant, goes over the section’s own by its id, which the section is given', () => {
    const { layout: withVariant, id } = addVariant(setSectionStyle(layout(), undefined, 1, 'background', 'white'))
    const next = setSectionStyle(withVariant, id, 1, 'background', 'black')
    expect(next.sections[1]).toMatchObject({ id: 'section', style: { background: 'white' } })
    expect(next.variants!.find((each) => each.id === id)!.overrides).toEqual({ section: { style: { background: 'black' } } })
    expect(sectionStyle(next, id, 1)).toEqual({ background: 'black' })
    expect(sectionStyle(next, undefined, 1)).toEqual({ background: 'white' })
    const back = removeSectionStyle(next, id, 1)
    expect(back.variants!.find((each) => each.id === id)!.overrides).toBeUndefined()
    expect(back.variants![0]!.overrides).toEqual({ side: { hidden: true } })
    expect(back.sections[1]!.style).toEqual({ background: 'white' })
  })
})

describe('a section stacked in columns', () => {
  it('stacks only when it repeats, and stops when it’s set to fill once', () => {
    expect(setStack(layout(), 1, true).sections[1]).toMatchObject({ repeat: true, stack: true })
    expect(setStack(layout(), 0, true).sections[0]!.stack).toBeUndefined()
    expect(setStack(setStack(layout(), 1, true), 1, false).sections[1]!.stack).toBeUndefined()
    expect(setRepeat(setStack(layout(), 1, true), 1, false).sections[1]).toEqual({ slots: [{ id: 'feature', fill: { take: 1 } }] })
  })
})

describe('the layout as a whole', () => {
  it('adds a section with a slot, repeating', () => {
    const { layout: next, id } = addSection(layout())
    expect(next.sections.at(-1)).toMatchObject({ repeat: true, slots: [{ id }] })
  })

  it('adds and removes variants', () => {
    const { layout: next, id } = addVariant(layout())
    expect(id).toBe('variant')
    expect(removeVariant(removeVariant(next, 'variant'), 'sub').variants).toBeUndefined()
  })

  it('gains a test of which pages it’s for, has one changed, and loses its match with its last', () => {
    const home = { version: 1, id: 'home', sections: [{ slots: [{ id: 'lead' }] }] }
    const one = withMatchTest(home, 0, 'app.isActive')
    expect(one.match).toEqual(['app.isActive'])
    expect(withMatchTest(one, 1, '!app.edition').match).toEqual(['app.isActive', '!app.edition'])
    expect(withMatchTest(one, 0, undefined)).toEqual(home)
  })

  it('makes a widget’s items full width and back, leaving no widths once it names none', () => {
    const home = { version: 1, id: 'home', sections: [] }
    const wide = setFullWidth(home, 'advert', true)
    expect(wide.widths).toEqual({ advert: 'full' })
    expect(setFullWidth(setFullWidth(wide, 'quote', true), 'advert', false).widths).toEqual({ quote: 'full' })
    expect(setFullWidth(wide, 'advert', false)).toEqual(home)
  })
})
