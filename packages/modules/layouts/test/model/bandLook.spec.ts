import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { bandColors, CORNERS, stepOf, swatchOf, textColors } from '@curlytail/layouts'

const kit = createKit({
  tokens: [
    { name: 'group-bg', default: '#fafafa' },
    { name: 'group-text', default: '#111111' },
    { name: 'gap-wide', default: '8px' },
  ],
})

describe('what a band is offered', () => {
  it('offers the colors made to go behind things first, the kit’s among them, and no token that isn’t a color', () => {
    const colors = bandColors(kit)
    expect(colors.slice(0, 2)).toEqual(['var(--w-bg)', 'var(--w-surface)'])
    expect(colors.indexOf('var(--w-group-bg)')).toBeLessThan(colors.indexOf('var(--w-text)'))
    expect(colors).toContain('var(--w-group-text)')
    expect(colors).not.toContain('var(--w-gap-wide)')
  })

  it('offers its text the text colors first', () => {
    expect(textColors(kit).slice(0, 2)).toEqual(['var(--w-text)', 'var(--w-muted)'])
  })

  it('draws a token’s swatch through the tokens it names', () => {
    expect(swatchOf('var(--w-card-bg)', kit)).toBe('#f4f4f5')
    expect(swatchOf('tomato')).toBe('tomato')
  })

  it('says a value typed in the JSON is none of the steps', () => {
    expect(stepOf(CORNERS, 'var(--w-radius-md)')).toBe('var(--w-radius-md)')
    expect(stepOf(CORNERS, undefined)).toBe('')
    expect(stepOf(CORNERS, '3px')).toBe('custom')
  })
})
