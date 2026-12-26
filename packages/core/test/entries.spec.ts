import { describe, expect, it } from 'vite-plus/test'
import * as app from '@curlytail/core'
import * as editing from '@curlytail/core/editing'
import * as definitions from '@curlytail/core/definitions'
import * as element from '@curlytail/core/element'
import * as embeds from '@curlytail/core/embeds'
import * as forms from '@curlytail/core/forms'
import * as layout from '@curlytail/core/layout'
import * as starter from '@curlytail/core/starter'
import * as video from '@curlytail/core/video'

describe('the main entry', () => {
  it('has what an app calls to draw widgets, and nothing an editor alone uses', () => {
    expect(Object.keys(app).sort()).toEqual(
      [
        'LibraryError',
        'NestedWidget',
        'Widget',
        'builtinBlocks',
        'createKit',
        'createLibraryLoader',
        'createRegionBlock',
        'darkTheme',
        'defineBlock',
        'defineContextSource',
        'defineSource',
        'defineTheme',
        'extendKit',
        'lightDark',
        'lightTheme',
        'pageStorage',
        'provideKit',
        'sanitizeHtml',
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

describe('the layout entry', () => {
  it('has what an app calls to place items in layouts, and none of what the other entries have', () => {
    expect(Object.keys(layout).sort()).toEqual(['Layout', 'SCREENS', 'pickLayout', 'useContextReader'])
    expect(Object.keys(layout).filter((name) => name in app || name in editing)).toEqual([])
  })
})

describe('the definitions entry', () => {
  it('has none of what the main entry has', () => {
    expect(Object.keys(definitions).filter((name) => name in app)).toEqual([])
  })
})

describe('the element entry', () => {
  it('has what defines the custom elements, and none of what the other entries have', () => {
    expect(Object.keys(element).sort()).toEqual(['defineLayoutElement', 'defineWidgetElement'])
    expect(Object.keys(element).filter((name) => name in app || name in editing)).toEqual([])
  })
})

describe('the optional entries', () => {
  it('have each only its own blocks, none in the main entry, so an app imports only those it draws', () => {
    expect(Object.keys(video)).toEqual(['videoBlock'])
    expect(Object.keys(embeds).sort()).toEqual(['createHtmlBlock', 'createIframeBlock', 'createTweetBlock'])
    expect(Object.keys(forms)).toEqual(['searchBlock'])
    expect(Object.keys(starter)).toEqual(['starterComponents'])
    for (const entry of [video, embeds, forms, starter]) expect(Object.keys(entry).filter((name) => name in app || name in editing)).toEqual([])
    for (const type of ['Video', 'Iframe', 'Html', 'Tweet', 'Search']) expect(app.builtinBlocks).not.toHaveProperty(type)
  })
})

// The setup's own canary, not core's: when it fails, the unit runner is wrong, not core.
describe('core', () => {
  it('runs its unit specs in happy-dom', () => {
    expect(navigator.userAgent).toContain('HappyDOM')
  })
})
