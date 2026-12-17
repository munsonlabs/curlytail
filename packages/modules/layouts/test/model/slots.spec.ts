import { describe, expect, it } from 'vite-plus/test'
import { addSlot, effectiveSlot, isOverridden, removeSlot, renameSlot, setAt, setSlotField } from '@curlytail/layouts'
import { ids, layout } from './fixtures'

describe('a slot in a variant', () => {
  it("reads the base's slot with the variant's overrides over it", () => {
    expect(effectiveSlot(layout(), 'sub', 'side')).toMatchObject({ id: 'side', hidden: true, fill: { take: 1 } })
    expect(effectiveSlot(layout(), undefined, 'side')?.hidden).toBeUndefined()
    expect(isOverridden(layout(), 'sub', 'side', 'hidden')).toBe(true)
    expect(isOverridden(layout(), undefined, 'side', 'hidden')).toBe(false)
  })

  it('sets a field on the slot, or in the variant, and tidies an empty override away', () => {
    expect(effectiveSlot(setSlotField(layout(), undefined, 'lead', 'hidden', true), undefined, 'lead')?.hidden).toBe(true)
    expect(setSlotField(layout(), 'sub', 'side', 'hidden', undefined).variants![0]!.overrides).toBeUndefined()
  })

  it('sets a size at one breakpoint, keeping the others, and takes it out when emptied', () => {
    expect(effectiveSlot(setAt(layout(), undefined, 'lead', 'span', 'sm', 6), undefined, 'lead')?.span).toEqual({ sm: 6, md: 12, lg: 8 })
    expect(effectiveSlot(setAt(layout(), undefined, 'side', 'span', 'lg', undefined), undefined, 'side')?.span).toBeUndefined()
  })
})

describe('adding, removing and renaming a slot', () => {
  it('adds one after another, with a free id, taking the next item', () => {
    const { layout: next, id } = addSlot(layout(), 'lead')
    expect(id).toBe('slot')
    expect(ids(next, 0)).toEqual(['lead', 'slot', 'side'])
    expect(addSlot(next, 'lead').id).toBe('slot-2')
  })

  it('removes one with what the variants said of it, but never the last', () => {
    const next = removeSlot(layout(), 'side')
    expect(ids(next, 0)).toEqual(['lead'])
    expect(next.variants![0]!.overrides).toBeUndefined()
    expect(next.variants![0]!.order).toEqual(['lead', 'feature'])
    const one = { version: 1, id: 'one', sections: [{ slots: [{ id: 'only' }] }] }
    expect(removeSlot(one, 'only')).toBe(one)
  })

  it("renames one everywhere, unless the name's taken", () => {
    const next = renameSlot(layout(), 'side', 'rail')
    expect(ids(next, 0)).toEqual(['lead', 'rail'])
    expect(next.variants![0]!.overrides).toEqual({ rail: { hidden: true } })
    expect(next.variants![0]!.order).toEqual(['rail', 'lead', 'feature'])
    const given = layout()
    expect(renameSlot(given, 'side', 'lead')).toBe(given)
  })
})
