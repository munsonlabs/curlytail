import { describe, expect, it } from 'vite-plus/test'
import { iconItems, searchIcons, stepInGrid, typedIcon } from '@/components/fields/IconPicker/scripts/iconSearch'
import type { IconGiven } from '@/components/fields/IconPicker/scripts/IconPicker.types'

const ICONS = iconItems(['house', { name: 'star', tags: ['favourite'] }, 'star', 'starburst', 'superstar', { name: 'heart', mark: 'primary' }])
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

describe('Icons as a picker offers them', () => {
  it('takes names, or objects with a name, each name once, the first kept', () => {
    expect(ICONS.map((icon) => icon.name)).toEqual(['house', 'star', 'starburst', 'superstar', 'heart'])
    expect(ICONS[1].tags).toEqual(['favourite'])
    expect(ICONS[4]).toEqual({ name: 'heart', tags: [], mark: 'primary' })
  })

  it('throws on an icon without a name, a programmer’s mistake', () => {
    expect(() => iconItems([{ tags: [] as string[] } as IconGiven])).toThrow('[pegboard]')
  })

  it('finds the name itself first, then names starting with it, names with it inside, and last tags', () => {
    expect(searchIcons(ICONS, 'STAR ').map((icon) => icon.name)).toEqual(['star', 'starburst', 'superstar'])
    expect(searchIcons(ICONS, 'favou').map((icon) => icon.name)).toEqual(['star'])
    expect(searchIcons(ICONS, '', 2)).toHaveLength(2)
  })

  it('offers a typed name only when the pattern allows it and it isn’t found', () => {
    expect(typedIcon('Rocket ', NAME, [])).toBe('rocket')
    expect(typedIcon('rocket', undefined, [])).toBeUndefined()
    expect(typedIcon('not a name', NAME, [])).toBeUndefined()
    expect(typedIcon('star', NAME, [{ name: 'star' }])).toBeUndefined()
  })

  it('moves through a grid with the arrows, up from the first row going back to the search', () => {
    expect(stepInGrid(0, 'ArrowRight', 12, 5)).toBe(1)
    expect(stepInGrid(6, 'ArrowUp', 12, 5)).toBe(1)
    expect(stepInGrid(2, 'ArrowUp', 12, 5)).toBe(-1)
    expect(stepInGrid(0, 'ArrowLeft', 12, 5)).toBe(0)
    expect(stepInGrid(9, 'ArrowDown', 12, 5)).toBe(9)
    expect(stepInGrid(4, 'Tab', 12, 5)).toBe(4)
  })
})
