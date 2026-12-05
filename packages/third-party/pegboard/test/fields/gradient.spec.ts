import { describe, expect, it } from 'vite-plus/test'
import {
  colourAt,
  formatGradient,
  newGradient,
  openPlace,
  parseGradient,
  sortStops,
  stopsBar,
} from '@/components/fields/GradientEditor/scripts/gradient'

describe('a gradient', () => {
  it('reads a linear gradient’s angle, in any unit or as a side or corner, and its stops', () => {
    expect(parseGradient('linear-gradient(90deg, #000 0%, rgba(0, 0, 0, 0.5) 100%)')).toEqual({
      type: 'linear',
      angle: 90,
      shape: 'circle',
      stops: [
        { colour: '#000', position: 0 },
        { colour: 'rgba(0, 0, 0, 0.5)', position: 100 },
      ],
    })
    expect(parseGradient('linear-gradient(0.5turn, red, blue)')?.angle).toBe(180)
    expect(parseGradient('linear-gradient(to left, red, blue)')?.angle).toBe(270)
    expect(parseGradient('linear-gradient(to top right, red, blue)')?.angle).toBe(45)
    expect(parseGradient('linear-gradient(red, blue)')?.angle).toBe(180)
  })

  it('reads a radial gradient’s shape as it was written', () => {
    expect(parseGradient('radial-gradient(circle at top, red, blue)')).toMatchObject({ type: 'radial', shape: 'circle at top' })
    expect(parseGradient('radial-gradient(red, blue)')).toMatchObject({ type: 'radial', shape: 'ellipse' })
  })

  it('works out the positions left out, as CSS does, and splits a stop with two', () => {
    expect(parseGradient('linear-gradient(red, white, blue 80%, black)')?.stops.map((stop) => stop.position)).toEqual([0, 40, 80, 100])
    expect(parseGradient('linear-gradient(red 10% 30%, blue)')?.stops).toEqual([
      { colour: 'red', position: 10 },
      { colour: 'red', position: 30 },
      { colour: 'blue', position: 100 },
    ])
  })

  it('reads nothing from what it can’t edit', () => {
    expect(parseGradient('')).toBeUndefined()
    expect(parseGradient('#fff')).toBeUndefined()
    expect(parseGradient('linear-gradient(red)')).toBeUndefined()
    expect(parseGradient('linear-gradient(red 10px, blue)')).toBeUndefined()
    expect(parseGradient('linear-gradient(red, 30%, blue)')).toBeUndefined()
    expect(parseGradient('conic-gradient(red, blue)')).toBeUndefined()
  })

  it('writes a gradient back as CSS, its stops in order', () => {
    expect(formatGradient(newGradient())).toBe('linear-gradient(90deg, #000000 0%, #ffffff 100%)')
    const radial = {
      type: 'radial' as const,
      angle: 0,
      shape: 'circle',
      stops: [
        { colour: 'blue', position: 100 },
        { colour: 'red', position: 12.345 },
      ],
    }
    expect(formatGradient(radial)).toBe('radial-gradient(circle, red 12.3%, blue 100%)')
    expect(stopsBar(radial.stops)).toBe('linear-gradient(to right, red 12.3%, blue 100%)')
  })

  it('sorts stops by position, keeping those at one place in their order', () => {
    const [a, b, c] = [
      { colour: 'a', position: 50 },
      { colour: 'b', position: 10 },
      { colour: 'c', position: 50 },
    ]
    expect(sortStops([a, b, c])).toEqual([b, a, c])
  })

  it('finds the colour at a place: a mix between two it can read, the nearer otherwise', () => {
    const stops = [
      { colour: '#000000', position: 0 },
      { colour: '#ffffff', position: 100 },
    ]
    expect(colourAt(stops, 50)).toBe('#808080')
    expect(colourAt([{ colour: '#000000', position: 20 }, ...stops.slice(1)], 10)).toBe('#000000')
    expect(colourAt([{ colour: 'var(--a)', position: 0 }, ...stops.slice(1)], 30)).toBe('var(--a)')
    expect(colourAt(stops, 120)).toBe('#ffffff')
  })

  it('puts a stop added with a button in the middle of the widest gap', () => {
    expect(openPlace(newGradient().stops)).toBe(50)
    const stops = [
      { colour: 'red', position: 20 },
      { colour: 'blue', position: 40 },
    ]
    expect(openPlace(stops)).toBe(70)
  })
})
