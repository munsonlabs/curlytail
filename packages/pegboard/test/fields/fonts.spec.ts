import { describe, expect, it } from 'vite-plus/test'
import { findFont, fontFamily, fontItems, searchFonts } from '@/components/fields/FontPicker/scripts/fonts'
import type { FontGiven } from '@/components/fields/FontPicker/scripts/FontPicker.types'

const ITEMS = fontItems(['Inter', { name: 'Système', stack: 'system-ui, sans-serif' }, { name: 'Open Sans' }])

describe('fonts', () => {
  it('takes names, or a name with its stack, a name alone being its own', () => {
    expect(ITEMS).toEqual([
      { name: 'Inter', stack: 'Inter' },
      { name: 'Système', stack: 'system-ui, sans-serif' },
      { name: 'Open Sans', stack: 'Open Sans' },
    ])
  })

  it('throws on a font that’s neither, a programmer’s mistake', () => {
    expect(() => fontItems([{ stack: 'serif' } as FontGiven])).toThrow('[pegboard]')
  })

  it('finds the item a value is, by its stack or its name', () => {
    expect(findFont(ITEMS, 'system-ui, sans-serif')?.name).toBe('Système')
    expect(findFont(ITEMS, 'Système')?.name).toBe('Système')
    expect(findFont(ITEMS, 'Comic Sans')).toBeUndefined()
  })

  it('searches by name, ignoring case and accents', () => {
    expect(searchFonts(ITEMS, 'syst').map((item) => item.name)).toEqual(['Système'])
    expect(searchFonts(ITEMS, 'SANS')).toHaveLength(1)
    expect(searchFonts(ITEMS, ' ')).toHaveLength(3)
  })

  it('quotes a family that needs it, to draw a font in itself', () => {
    expect(fontFamily('Open Sans, sans-serif')).toBe('"Open Sans", sans-serif')
    expect(fontFamily('Inter')).toBe('Inter')
    expect(fontFamily('"Fira Code", ui-monospace')).toBe('"Fira Code", ui-monospace')
    expect(fontFamily('8bit Wonder')).toBe('"8bit Wonder"')
  })
})
