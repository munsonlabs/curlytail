import { describe, expect, it } from 'vite-plus/test'
import { createKit, defineSource } from '@curlytail/core'
import { defineStudioEntry } from '@curlytail/builds/entry'

const kit = createKit({ id: 'news' })

describe('an app, as its studio entry gives it', () => {
  it('is returned as given, its name its id when it has none', () => {
    expect(defineStudioEntry({ id: 'news', kit, samples: [] })).toEqual({ id: 'news', name: 'news', kit, samples: [] })
    expect(defineStudioEntry({ id: 'news', name: 'News', kit }).name).toBe('News')
    expect(defineStudioEntry({ id: 'news', kit, inspector: { fieldHints: { Repeat: { items: ['stories'] } } } }).inspector).toEqual({
      fieldHints: { Repeat: { items: ['stories'] } },
    })
  })

  it('takes the layouts a new library starts with, the context its widgets read, what tells its samples apart and their kind', () => {
    const home = { version: 1, id: 'home', kind: 'layout', sections: [] }
    const sampleKey = (story: unknown) => (story as { id: string }).id
    const sampleType = (story: unknown) => (story as { kind: string }).kind
    expect(defineStudioEntry({ id: 'news', kit, layouts: [home], context: { subscriber: false }, sampleKey, sampleType })).toMatchObject({
      layouts: [home],
      context: { subscriber: false },
      sampleKey,
      sampleType,
    })
  })

  it('takes what a studio reads of it: its feed’s samples, its page’s files and its branding', () => {
    const samplesFrom = (json: unknown) => (json as { items: Record<string, unknown>[] }).items
    const previewFiles = ({ samples }: { samples: unknown[] }) => ({ 'feed.json': samples })
    const branding = { name: 'The Herald', logo: '<svg/>' }
    expect(defineStudioEntry({ id: 'news', kit, samplesFrom, previewFiles, branding })).toMatchObject({ samplesFrom, previewFiles, branding })
  })

  it('takes its words for the AI as they are, the AI module’s to check', () => {
    const scores = { id: 'scores', title: 'Live scores', prompt: 'A card for live scores' }
    const ai = { guide: { bindPath: 'story.title' }, suggestions: [scores] }
    expect(defineStudioEntry({ id: 'news', kit, ai }).ai).toEqual(ai)
  })

  it('needs an id and a kit, and says so in a sentence', () => {
    expect(() => defineStudioEntry({ kit } as never)).toThrow(
      '[curlytail] defineStudioEntry: the app needs an id, in lowercase letters, digits and dashes (stories).',
    )
    expect(() => defineStudioEntry({ id: 'News!', kit })).toThrow('the app needs an id')
    expect(() => defineStudioEntry({ id: 'news' } as never)).toThrow('the app needs its kit, made with createKit.')
    expect(() => defineStudioEntry({ id: 'news', kit: { blocks: [] } } as never)).toThrow('made with createKit')
  })

  it('refuses a key of the wrong kind, or one it doesn’t know', () => {
    expect(() => defineStudioEntry({ id: 'news', kit, samples: {} } as never)).toThrow("the app's samples is a list.")
    expect(() => defineStudioEntry({ id: 'news', kit, widgets: 'all' } as never)).toThrow("the app's widgets is a list.")
    expect(() => defineStudioEntry({ id: 'news', kit, name: 7 } as never)).toThrow("the app's name is a string.")
    expect(() => defineStudioEntry({ id: 'news', kit, layouts: {} } as never)).toThrow("the app's layouts is a list.")
    expect(() => defineStudioEntry({ id: 'news', kit, context: [] } as never)).toThrow("the app's context is what its widgets read of the app")
    expect(() => defineStudioEntry({ id: 'news', kit, sampleKey: 'id' } as never)).toThrow("the app's sampleKey is a function")
    expect(() => defineStudioEntry({ id: 'news', kit, sampleType: 'type' } as never)).toThrow("the app's sampleType is a function")
    expect(() => defineStudioEntry({ id: 'news', kit, samplesFrom: 'items' } as never)).toThrow("the app's samplesFrom is a function")
    expect(() => defineStudioEntry({ id: 'news', kit, previewFiles: {} } as never)).toThrow("the app's previewFiles is a function")
    expect(() => defineStudioEntry({ id: 'news', kit, branding: 'Herald' } as never)).toThrow("the app's branding is its name and marks")
    expect(() => defineStudioEntry({ id: 'news', kit, branding: { colour: 'red' } } as never)).toThrow(`the app's branding has no "colour"`)
    expect(() => defineStudioEntry({ id: 'news', kit, branding: { logo: 7 } } as never)).toThrow("the app's branding's logo is text.")
    expect(() => defineStudioEntry({ id: 'news', kit, sample: [] } as never)).toThrow(
      `the app has no "sample": it's { id, name, kit, samples, widgets, layouts, context, sampleKey, sampleType, inspector, webviews, samplesFrom, previewFiles, branding, ai }.`,
    )
  })

  it('takes its webviews, each drawn with the app’s kit and what it adds, and says what’s wrong with one', () => {
    const extra = defineSource({ id: 'extra', fields: { note: { type: 'string' } }, setup: () => ({ note: 'Extra' }) })
    const page = { id: 'story-page', name: 'Story page', sources: [extra], parts: { header: 'story-header' } }
    const [drawn] = defineStudioEntry({ id: 'news', kit, webviews: [page] }).webviews!
    expect(drawn).toMatchObject(page)
    expect(Object.keys(drawn!.kit.sources)).toEqual([...Object.keys(kit.sources).filter((id) => id !== 'screen'), 'extra', 'screen'])
    expect(defineStudioEntry({ id: 'news', kit, webviews: [{ id: 'plain', parts: {} }] }).webviews![0]!.kit).toBe(kit)
    const ai = { guide: { bindPath: 'clip.title' }, changes: [{ id: 'count', title: 'A count', prompt: 'Add a share count' }] }
    expect(defineStudioEntry({ id: 'news', kit, webviews: [{ id: 'plain', parts: {}, ai }] }).webviews![0]!.ai).toBe(ai)
    const wrong = (webviews: unknown) => () => defineStudioEntry({ id: 'news', kit, webviews } as never)
    expect(wrong({})).toThrow("the app's webviews are a list")
    expect(wrong([{ id: 'Story', parts: {} }])).toThrow('each webview needs an id')
    expect(wrong([{ id: 'page', sources: extra, parts: {} }])).toThrow("the page webview's sources are a list")
    expect(wrong([{ id: 'page', kit, parts: {} }])).toThrow('the page webview has no "kit"')
    expect(wrong([page, page])).toThrow('two webviews are called story-page')
  })

  it('refuses what isn’t an app at all', () => {
    expect(() => defineStudioEntry(undefined as never)).toThrow('give it the app: { id, name, kit, samples, widgets }.')
  })
})
