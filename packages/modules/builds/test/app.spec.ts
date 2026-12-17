import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { defineApp } from '@curlytail/builds/app'

const kit = createKit({ id: 'news' })

describe('an app, as its studio entry gives it', () => {
  it('is returned as given, its name its id when it has none', () => {
    expect(defineApp({ id: 'news', kit, samples: [] })).toEqual({ id: 'news', name: 'news', kit, samples: [] })
    expect(defineApp({ id: 'news', name: 'News', kit }).name).toBe('News')
    expect(defineApp({ id: 'news', kit, inspector: { fieldHints: { Repeat: { items: ['stories'] } } } }).inspector).toEqual({
      fieldHints: { Repeat: { items: ['stories'] } },
    })
  })

  it('takes the layouts a new library starts with, the context its widgets read and what tells its samples apart', () => {
    const home = { version: 1, id: 'home', kind: 'layout', sections: [] }
    const sampleKey = (story: unknown) => (story as { id: string }).id
    expect(defineApp({ id: 'news', kit, layouts: [home], context: { subscriber: false }, sampleKey })).toMatchObject({
      layouts: [home],
      context: { subscriber: false },
      sampleKey,
    })
  })

  it('takes what a studio reads of it: its feed’s samples, its page’s files and its branding', () => {
    const samplesFrom = (json: unknown) => (json as { items: Record<string, unknown>[] }).items
    const previewFiles = ({ samples }: { samples: unknown[] }) => ({ 'feed.json': samples })
    const branding = { name: 'The Herald', logo: '<svg/>' }
    expect(defineApp({ id: 'news', kit, samplesFrom, previewFiles, branding })).toMatchObject({ samplesFrom, previewFiles, branding })
  })

  it('takes its words for the AI, and says what’s wrong with them', () => {
    const scores = { id: 'scores', title: 'Live scores', prompt: 'A card for live scores' }
    const ai = { guide: { bindPath: 'story.title' }, suggestions: [scores] }
    expect(defineApp({ id: 'news', kit, ai }).ai).toEqual(ai)
    const wrong = (ai: unknown) => () => defineApp({ id: 'news', kit, ai } as never)
    expect(wrong([])).toThrow("the app's ai is its words for the AI")
    expect(wrong({ rules: '' })).toThrow(`the app's ai has no "rules"`)
    expect(wrong({ suggestions: [{ id: 'scores', title: 'Live scores' }] })).toThrow(
      "the app's ai.suggestions are a list, each { id, title, prompt }.",
    )
    expect(wrong({ guide: 'story.title' })).toThrow("the app's ai.guide is its examples for the AI by name")
    expect(wrong({ guide: { bindPath: 7 } })).toThrow("the app's ai.guide's bindPath is text.")
  })

  it('needs an id and a kit, and says so in a sentence', () => {
    expect(() => defineApp({ kit } as never)).toThrow(
      '[curlytail] defineApp: the app needs an id, in lowercase letters, digits and dashes (stories).',
    )
    expect(() => defineApp({ id: 'News!', kit })).toThrow('the app needs an id')
    expect(() => defineApp({ id: 'news' } as never)).toThrow('the app needs its kit, made with createKit.')
    expect(() => defineApp({ id: 'news', kit: { blocks: [] } } as never)).toThrow('made with createKit')
  })

  it('refuses a key of the wrong kind, or one it doesn’t know', () => {
    expect(() => defineApp({ id: 'news', kit, samples: {} } as never)).toThrow("the app's samples is a list.")
    expect(() => defineApp({ id: 'news', kit, widgets: 'all' } as never)).toThrow("the app's widgets is a list.")
    expect(() => defineApp({ id: 'news', kit, name: 7 } as never)).toThrow("the app's name is a string.")
    expect(() => defineApp({ id: 'news', kit, inspector: [] } as never)).toThrow("the app's inspector is its options for visual editing")
    expect(() => defineApp({ id: 'news', kit, layouts: {} } as never)).toThrow("the app's layouts is a list.")
    expect(() => defineApp({ id: 'news', kit, context: [] } as never)).toThrow("the app's context is what its widgets read of the app")
    expect(() => defineApp({ id: 'news', kit, sampleKey: 'id' } as never)).toThrow("the app's sampleKey is a function")
    expect(() => defineApp({ id: 'news', kit, samplesFrom: 'items' } as never)).toThrow("the app's samplesFrom is a function")
    expect(() => defineApp({ id: 'news', kit, previewFiles: {} } as never)).toThrow("the app's previewFiles is a function")
    expect(() => defineApp({ id: 'news', kit, branding: 'Herald' } as never)).toThrow("the app's branding is its name and marks")
    expect(() => defineApp({ id: 'news', kit, branding: { colour: 'red' } } as never)).toThrow(`the app's branding has no "colour"`)
    expect(() => defineApp({ id: 'news', kit, branding: { logo: 7 } } as never)).toThrow("the app's branding's logo is text.")
    expect(() => defineApp({ id: 'news', kit, sample: [] } as never)).toThrow(
      `the app has no "sample": it's { id, name, kit, samples, widgets, layouts, context, sampleKey, inspector, webviews, samplesFrom, previewFiles, branding, ai }.`,
    )
  })

  it('takes its webviews, each a whole page with its own kit, and says what’s wrong with one', () => {
    const page = { id: 'story-page', name: 'Story page', kit, parts: { header: 'story-header' } }
    expect(defineApp({ id: 'news', kit, webviews: [page] }).webviews).toEqual([page])
    const wrong = (webviews: unknown) => () => defineApp({ id: 'news', kit, webviews } as never)
    expect(wrong({})).toThrow("the app's webviews are a list")
    expect(wrong([{ id: 'Story', kit }])).toThrow('each webview needs an id')
    expect(wrong([{ id: 'page' }])).toThrow('the page webview needs its kit')
    expect(wrong([{ id: 'page', kit, url: 'https://example.com' }])).toThrow('the page webview has no "url"')
    expect(wrong([page, page])).toThrow('two webviews are called story-page')
  })

  it('refuses what isn’t an app at all', () => {
    expect(() => defineApp(undefined as never)).toThrow('give it the app: { id, name, kit, samples, widgets }.')
  })
})
