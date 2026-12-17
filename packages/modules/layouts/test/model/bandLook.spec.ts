import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { bandColours, CORNERS, stepOf, swatchOf, textColours } from '@curlytail/layouts'

const kit = createKit({
  tokens: [
    { name: 'group-bg', default: '#fafafa' },
    { name: 'group-text', default: '#111111' },
    { name: 'gap-wide', default: '8px' },
  ],
})

describe('what a band is offered', () => {
  it('offers the colours made to go behind things first, the kit’s among them, and no token that isn’t a colour', () => {
    const colours = bandColours(kit)
    expect(colours.slice(0, 2)).toEqual(['var(--w-bg)', 'var(--w-surface)'])
    expect(colours.indexOf('var(--w-group-bg)')).toBeLessThan(colours.indexOf('var(--w-text)'))
    expect(colours).toContain('var(--w-group-text)')
    expect(colours).not.toContain('var(--w-gap-wide)')
  })

  it('offers its text the text colours first', () => {
    expect(textColours(kit).slice(0, 2)).toEqual(['var(--w-text)', 'var(--w-muted)'])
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
