import { describe, expect, it } from 'vite-plus/test'
import { atBreakpoint } from '@curlytail/core/editing'
import { SCREENS } from '@curlytail/core/layout'
// The screen a width is, at each edge, apart from a layout measuring itself.
import { screenFor } from '../../src/layouts/screens'

describe('screens', () => {
  it('are a phone, a tablet and a desktop, each a breakpoint a layout sets its spans at', () => {
    expect(SCREENS.map((screen) => [screen.id, screen.breakpoint])).toEqual([
      ['phone', 'sm'],
      ['tablet', 'md'],
      ['desktop', 'lg'],
    ])
  })

  it('name the screen a width is drawn on', () => {
    expect([390, 639, 640, 1023, 1024, 1280].map((width) => screenFor(width).id)).toEqual([
      'phone',
      'phone',
      'tablet',
      'tablet',
      'desktop',
      'desktop',
    ])
  })

  it('read a value at a breakpoint, else the nearest below it, else the fallback', () => {
    expect(atBreakpoint({ sm: 12, lg: 4 }, 'md')).toBe(12)
    expect(atBreakpoint({ sm: 12, lg: 4 }, 'lg')).toBe(4)
    expect(atBreakpoint({ lg: 4 }, 'sm', 6)).toBe(6)
    expect(atBreakpoint(undefined, 'md')).toBeUndefined()
  })
})
