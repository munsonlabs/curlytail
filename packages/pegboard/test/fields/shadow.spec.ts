import { describe, expect, it } from 'vite-plus/test'
import { formatShadow, newShadowLayer, parseShadow } from '@/components/fields/ShadowEditor/scripts/shadow'
import { splitCss } from '@/utils/splitCss'

describe('a box-shadow', () => {
  it('reads each layer’s offsets, blur, spread, colour and inset, in any order CSS allows', () => {
    expect(parseShadow('0 4px 12px rgba(0, 0, 0, 0.2), inset 0 1px #fff')).toEqual([
      { inset: false, x: '0', y: '4px', blur: '12px', spread: '0', colour: 'rgba(0, 0, 0, 0.2)' },
      { inset: true, x: '0', y: '1px', blur: '0', spread: '0', colour: '#fff' },
    ])
    expect(parseShadow('var(--shade) 2px 2px 0 1px inset')).toEqual([
      { inset: true, x: '2px', y: '2px', blur: '0', spread: '1px', colour: 'var(--shade)' },
    ])
  })

  it('reads none, or nothing, as no layers', () => {
    expect(parseShadow('none')).toEqual([])
    expect(parseShadow('')).toEqual([])
    expect(parseShadow(undefined)).toEqual([])
  })

  it('reads nothing from a shadow it can’t: a lone offset, two colours, five lengths', () => {
    expect(parseShadow('4px red')).toBeUndefined()
    expect(parseShadow('1px 1px red blue')).toBeUndefined()
    expect(parseShadow('1px 1px 1px 1px 1px')).toBeUndefined()
  })

  it('writes layers back as one value, and none for none', () => {
    const layers = [newShadowLayer(), { inset: true, x: '0', y: '1px', blur: '', spread: '', colour: '' }]
    expect(formatShadow(layers)).toBe('0px 4px 12px 0px rgba(0, 0, 0, 0.15), inset 0 1px 0 0')
    expect(formatShadow([])).toBe('none')
    expect(formatShadow(parseShadow('inset 0 1px 2px 3px #000') ?? [])).toBe('inset 0 1px 2px 3px #000')
  })
})

describe('a CSS value’s parts', () => {
  it('splits outside brackets only', () => {
    expect(splitCss('rgba(0, 0, 0, 0.2) 10%, red', ',')).toEqual(['rgba(0, 0, 0, 0.2) 10%', 'red'])
    expect(splitCss(' rgba(0, 0, 0, 0.2)   10% ', ' ')).toEqual(['rgba(0, 0, 0, 0.2)', '10%'])
  })
})
