import { describe, expect, it } from 'vite-plus/test'
import { moveSection, moveSlot, moveToSection, orderIn, setRepeat } from '@curlytail/layouts'
import { ids, layout } from './fixtures'

describe('the order of slots', () => {
  it("lists a section's slots in the variant's order", () => {
    expect(orderIn(layout(), undefined, 0)).toEqual(['lead', 'side'])
    expect(orderIn(layout(), 'sub', 0)).toEqual(['side', 'lead'])
  })

  it('moves a slot in the base by its place, in a variant by its order', () => {
    expect(ids(moveSlot(layout(), undefined, 'side', 0), 0)).toEqual(['side', 'lead'])
    const inVariant = moveSlot(layout(), 'sub', 'side', 1)
    expect(ids(inVariant, 0)).toEqual(['lead', 'side'])
    expect(inVariant.variants![0]!.order).toEqual(['lead', 'side', 'feature'])
  })

  it('moves a section up or down, and not past either end', () => {
    expect(moveSection(layout(), 1, -1).sections[0]!.repeat).toBe(true)
    const given = layout()
    expect(moveSection(given, 0, -1)).toBe(given)
  })
})

describe('sections', () => {
  it('moving a pinned slot into a repeating section makes it take the next item', () => {
    const moved = moveToSection(layout(), 'lead', 1)
    expect(ids(moved, 0)).toEqual(['side'])
    expect(moved.sections[1]!.slots.at(-1)).toEqual({ id: 'lead', span: { md: 12, lg: 8 }, fill: { take: 1 } })
  })

  it('drops a section its last slot leaves', () => {
    expect(moveToSection(layout(), 'feature', 0).sections).toHaveLength(1)
  })

  it('repeats a section a number of times or while items last, unpinning its slots', () => {
    const repeated = setRepeat(layout(), 0, 3)
    expect(repeated.sections[0]!.repeat).toBe(3)
    expect(repeated.sections[0]!.slots[0]!.pin).toBeUndefined()
    expect(setRepeat(layout(), 1, false).sections[1]!.repeat).toBeUndefined()
  })
})
