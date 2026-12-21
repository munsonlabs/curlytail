import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { isTokenClash, kitLook, lookOrigin, lookUpdates, updateLook } from '@curlytail/core/editing'

const then = { '--w-accent': '#07866b', '--w-radius': '8px', '--w-gap': '12px' }
const now = { '--w-accent': '#b42318', '--w-radius': '4px', '--w-gap': '12px' }

describe('a library’s look against its template’s', () => {
  it('is the kit’s first theme over each token’s default', () => {
    const kit = createKit({ themes: [{ id: 'paper', values: { accent: '#07866b' } }] })
    expect(kitLook(kit)['--w-accent']).toBe('#07866b')
    expect(kitLook(kit)['--w-carousel-dot-size']).toBe('8px')
  })

  it('names each token the template changed since, its value then and now, and the library’s own where it set one', () => {
    const updates = lookUpdates({ accent: '#1d4ed8' }, lookOrigin(then), now)
    expect(updates).toEqual([
      { token: '--w-accent', was: '#07866b', now: '#b42318', library: '#1d4ed8' },
      { token: '--w-radius', was: '8px', now: '4px' },
    ])
    expect(updates.map(isTokenClash)).toEqual([true, false])
  })

  it('names nothing for a library that never took the template’s look, or once it has taken it as it is', () => {
    expect(lookUpdates({}, undefined, now)).toEqual([])
    expect(lookUpdates({ '--w-accent': '#1d4ed8' }, lookOrigin(now), now)).toEqual([])
  })

  it('is no clash where the library set a token to what the template has now', () => {
    expect(lookUpdates({ '--w-accent': '#b42318' }, lookOrigin(then), now).filter(isTokenClash)).toEqual([])
  })

  it('keeps the library’s value of a clash, unless it picks the template’s, which it then follows', () => {
    const vars = { accent: '#1d4ed8', '--w-shadow': 'none' }
    const updates = lookUpdates(vars, lookOrigin(then), now)
    expect(updateLook(vars, updates)).toEqual(vars)
    expect(updateLook(vars, updates, { '--w-accent': 'library' })).toEqual(vars)
    expect(updateLook(vars, updates, { '--w-accent': 'template' })).toEqual({ '--w-shadow': 'none' })
  })
})
