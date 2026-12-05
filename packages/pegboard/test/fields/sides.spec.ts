import { describe, expect, it } from 'vite-plus/test'
import { joinSides, sideChange, sidesOf, splitSides } from '@/components/fields/BoxSides/scripts/sides'

describe('a box’s sides', () => {
  it('reads a shorthand of one to four values into top, right, bottom and left', () => {
    expect(splitSides('8px')).toEqual(['8px', '8px', '8px', '8px'])
    expect(splitSides('0 var(--inset)')).toEqual(['0', 'var(--inset)', '0', 'var(--inset)'])
    expect(splitSides('1px 2px 3px')).toEqual(['1px', '2px', '3px', '2px'])
    expect(splitSides('calc(1px + 2px) 0')).toEqual(['calc(1px + 2px)', '0', 'calc(1px + 2px)', '0'])
    expect(splitSides(undefined)).toEqual(['', '', '', ''])
  })

  it('writes the shortest shorthand back, a side left empty being 0', () => {
    expect(joinSides(['8px', '8px', '8px', '8px'])).toBe('8px')
    expect(joinSides(['0', '4px', '0', '4px'])).toBe('0 4px')
    expect(joinSides(['1px', '2px', '3px', '2px'])).toBe('1px 2px 3px')
    expect(joinSides(['12px', '', '', ''])).toBe('12px 0 0')
    expect(joinSides(['', '', '', ''])).toBe('')
  })

  it('reads longhands over the shorthand, and folds them into it when a side changes', () => {
    const style = { padding: '0 var(--inset)', 'margin-top': '12px', 'margin-bottom': 'var(--inset)' }
    expect(sidesOf(style, 'margin')).toEqual(['12px', '', 'var(--inset)', ''])
    expect(sideChange(style, 'margin', 'left', '4px')).toEqual({
      margin: '12px 0 var(--inset) 4px',
      'margin-top': undefined,
      'margin-right': undefined,
      'margin-bottom': undefined,
      'margin-left': undefined,
    })
    expect(sideChange({ padding: '8px' }, 'padding', 'top', '')).toMatchObject({ padding: '0 8px 8px' })
  })
})
