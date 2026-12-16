import { describe, expect, it } from 'vite-plus/test'
import * as app from '@curlytail/core'
import * as editing from '@curlytail/core/editing'

describe('the main entry', () => {
  it('has what an app calls to draw widgets, and nothing an editor alone uses', () => {
    expect(Object.keys(app).sort()).toEqual(
      [
        'LibraryError',
        'Widget',
        'builtinBlocks',
        'createKit',
        'createLibraryLoader',
        'createRegionBlock',
        'darkTheme',
        'defineBlock',
        'defineSource',
        'defineTheme',
        'extendKit',
        'lightDark',
        'lightTheme',
        'provideKit',
        'tokens',
      ].sort(),
    )
  })
})

describe('the editing entry', () => {
  it('has none of what the main entry has', () => {
    expect(Object.keys(editing).filter((name) => name in app)).toEqual([])
  })
})

describe('core', () => {
  it('runs its unit specs in happy-dom', () => {
    expect(navigator.userAgent).toContain('HappyDOM')
  })
})
