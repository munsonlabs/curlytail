import { describe, expect, it } from 'vite-plus/test'
import { formatColour, fromHsv, parseColour, toHsv } from '@/utils/colour'

describe('colours', () => {
  it('reads hex and rgb, with or without alpha, and nothing else', () => {
    expect(parseColour('#c2410c')).toEqual({ r: 194, g: 65, b: 12, a: 1 })
    expect(parseColour('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 })
    expect(parseColour('#00000080')).toEqual({ r: 0, g: 0, b: 0, a: 0.5 })
    expect(parseColour('rgba(10, 20, 30, 0.25)')).toEqual({ r: 10, g: 20, b: 30, a: 0.25 })
    expect(parseColour('rgb(10 20 30 / 50%)')).toEqual({ r: 10, g: 20, b: 30, a: 0.5 })
    expect(parseColour('var(--accent)')).toBeUndefined()
    expect(parseColour('light-dark(#fff, #000)')).toBeUndefined()
  })

  it('writes hex when opaque, rgba when not', () => {
    expect(formatColour({ r: 194, g: 65, b: 12 })).toBe('#c2410c')
    expect(formatColour({ r: 0, g: 0, b: 0, a: 0.5 })).toBe('rgba(0, 0, 0, 0.5)')
  })

  it('goes to hue, saturation and value and back to the same colour', () => {
    for (const hex of ['#c2410c', '#16a34a', '#2563eb', '#000000', '#ffffff', '#808080']) {
      const rgb = parseColour(hex)!
      expect(formatColour(fromHsv(toHsv(rgb)))).toBe(hex)
    }
    expect(toHsv({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 1, v: 1 })
  })
})
