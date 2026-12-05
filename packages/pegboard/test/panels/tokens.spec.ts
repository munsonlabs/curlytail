import { describe, expect, it } from 'vite-plus/test'
import { fontStack, fontStacks, groupTokens, tokenKind } from '@/components/panels/TokensEditor/scripts/tokens'
import { lightDarkParts, setLightDarkHalf, toggleLightDark } from '@/components/panels/TokensEditor/scripts/lightDark'
import type { Token } from '@/components/panels/TokensEditor/scripts/TokensEditor.types'

describe('a token’s kind', () => {
  it('is its own, when it says', () => {
    expect(tokenKind({ name: 'muted', kind: 'colour' }, 'var(--grey)')).toBe('colour')
  })

  it('is worked out from its value: a colour, a gradient, or a size', () => {
    expect(tokenKind({ name: 'bg' }, '#fff')).toBe('colour')
    expect(tokenKind({ name: 'bg' }, 'light-dark(#fff, #000)')).toBe('colour')
    expect(tokenKind({ name: 'ink' }, 'oklch(0.5 0.1 200)')).toBe('colour')
    expect(tokenKind({ name: 'hero' }, 'linear-gradient(90deg, #000, #fff)')).toBe('gradient')
    expect(tokenKind({ name: 'radius' }, '12px')).toBe('size')
  })

  it('is a shadow or a font by its name, and text for anything else', () => {
    expect(tokenKind({ name: 'shadow-md' }, 'var(--lift)')).toBe('shadow')
    expect(tokenKind({ name: 'font-heading' }, 'Georgia, serif')).toBe('font')
    expect(tokenKind({ name: 'title-font' }, 'inherit')).toBe('font')
    expect(tokenKind({ name: 'font-weight' }, 'bold')).toBe('text')
    expect(tokenKind({ name: 'gap' }, 'var(--space-2)')).toBe('text')
  })
})

describe('tokens in groups', () => {
  const TOKENS = [{ name: 'accent', group: 'Colours' }, { name: 'radius', group: 'Shape' }, { name: 'bg', group: 'Colours' }, { name: 'tracking' }]

  it('are by their own group, in the order the groups first come, with the ungrouped last', () => {
    expect(groupTokens(TOKENS).map((group) => [group.label, group.tokens.map((token) => token.name)])).toEqual([
      ['Colours', ['accent', 'bg']],
      ['Shape', ['radius']],
      ['Other', ['tracking']],
    ])
  })

  it('are one list with no heading when none has a group', () => {
    expect(groupTokens([{ name: 'a' }, { name: 'b' }])).toEqual([{ label: '', tokens: [{ name: 'a' }, { name: 'b' }] }])
  })

  it('go in the first rule that takes each, with no group that’s empty', () => {
    const rules = [
      { label: 'Ours', test: (token: Token) => token.name === 'bg' },
      { label: 'Colours', test: (token: Token) => token.group === 'Colours' },
      { label: 'Nothing', test: () => false },
    ]
    expect(groupTokens(TOKENS, rules).map((group) => [group.label, group.tokens.map((token) => token.name)])).toEqual([
      ['Ours', ['bg']],
      ['Colours', ['accent']],
      ['Other', ['radius', 'tracking']],
    ])
  })
})

describe('a font token’s stacks', () => {
  it('put the family before the stack it has now, without it', () => {
    expect(fontStack('Inter', '"Inter", Helvetica, sans-serif')).toBe('"Inter", Helvetica, sans-serif')
    expect(fontStack('Lora', 'Inter, sans-serif')).toBe('"Lora", Inter, sans-serif')
  })

  it('fall back to a stack every device has, or the token’s own', () => {
    expect(fontStack('Inter', 'inherit')).toBe('"Inter", system-ui, sans-serif')
    expect(fontStack('Lora', '', 'Georgia, serif')).toBe('"Lora", Georgia, serif')
  })

  it('take a font with a stack of its own as it is', () => {
    expect(fontStacks(['Inter', { name: 'System', stack: 'system-ui' }], 'serif')).toEqual(['"Inter", serif', 'system-ui'])
  })
})

describe('light-dark()', () => {
  it('splits into its halves on the comma outside any brackets', () => {
    expect(lightDarkParts('light-dark(rgb(0, 0, 0), #fff)')).toEqual(['rgb(0, 0, 0)', '#fff'])
    expect(lightDarkParts('#fff')).toBeUndefined()
  })

  it('is made from one value, and back to its light half', () => {
    expect(toggleLightDark('#fff')).toBe('light-dark(#fff, #fff)')
    expect(toggleLightDark('light-dark(#fff, #000)')).toBe('#fff')
  })

  it('has one half set at a time', () => {
    expect(setLightDarkHalf('light-dark(#fff, #000)', 1, '#111')).toBe('light-dark(#fff, #111)')
    expect(setLightDarkHalf(undefined, 0, '#fff')).toBe('light-dark(#fff, )')
  })
})
