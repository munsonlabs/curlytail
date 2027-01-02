import { describe, expect, it } from 'vite-plus/test'
import { placeItems, resolveLayout, validateLayout } from '@curlytail/core/editing'
import { pickLayout } from '@curlytail/core/layout'
import type { LayoutDefinition } from '@curlytail/core'
import { editions, frontLayout, exampleKit, layouts, samples, timelineLayout, widgets } from 'example-kit'
import app from 'example-kit/studio'

const reading = (context: Record<string, unknown>) => (path: string) => context[path.replace(/^app\./, '')]
const placed = (context: Record<string, unknown>, layout: LayoutDefinition = frontLayout) =>
  placeItems(resolveLayout(layout, reading(context)).layout, samples, { definitions: widgets }).map(({ slot, items }) => [
    slot.id,
    items.map((item) => item.id),
  ])

describe('the kit’s studio entry', () => {
  it('is the app a studio edits its libraries with, on a bridge with no native side, put on the studio’s page', () => {
    expect(app).toMatchObject({ id: 'example', name: 'Example', kit: exampleKit, samples, widgets, layouts: [timelineLayout, frontLayout] })
    expect(app.sampleKey!(samples[0])).toBe('rail-strike')
    expect(app.sampleType!(samples[0])).toBe('news')
    expect(app.context).toMatchObject({ view: 'timeline', subscriber: false, stories: samples, editions })
    expect(globalThis.exampleBridge).toBe(app.context)
  })

  it('has two webviews, the article page and the clips, each with its own kit, widgets and parts', () => {
    expect(app.webviews!.map((webview) => [webview.id, Object.keys(webview.parts!)])).toEqual([
      ['article', ['header', 'body', 'aboveRelated', 'related', 'relatedCard']],
      ['clips', ['rail', 'info', 'aboveInfo', 'extra']],
    ])
    expect(Object.keys(app.webviews![1]!.kit.sources)).toContain('clip')
    expect(Object.keys(app.webviews![0]!.kit.sources)).toContain('page')
  })

  it('gives the AI its words, each webview its own over them: the clips changes to its parts and no widgets to make', () => {
    expect(app.ai?.guide).toMatchObject({ bindPath: 'story.headline', one: 'story' })
    const [article, clips] = app.webviews!
    expect(clips!.ai).toMatchObject({ guide: { bindPath: 'clip.likes', one: 'clip' } })
    expect([clips!.ai?.suggestions, clips!.ai?.changes?.map((change) => change.id)]).toEqual([undefined, ['share', 'maker', 'sound']])
    expect(article!.ai?.suggestions?.map((suggestion) => suggestion.id)).toEqual(['related-row'])
  })
})

describe('the front page’s layout', () => {
  it('is one the kit can place', () => {
    expect(validateLayout(exampleKit, frontLayout, { definitions: widgets })).toEqual([])
  })

  it('leads with a story with a picture, live coverage and an opinion beside it, then three a row', () => {
    const front = placed({ subscriber: false })
    expect(front.slice(0, 6)).toEqual([
      ['lead', ['waterfront']],
      ['live', ['storm-live']],
      ['opinion', ['cycle-lanes']],
      ['left', ['rail-strike']],
      ['middle', ['search']],
      ['right', ['latest-edition']],
    ])
    expect(front.flatMap(([, items]) => items).sort()).toEqual(samples.map((sample) => sample.id).sort())
  })

  it('puts the opinion first for a subscriber', () => {
    const subscriber = resolveLayout(frontLayout, reading({ subscriber: true }))
    expect([subscriber.variant, subscriber.layout.sections[0]!.slots.map((slot) => slot.id)]).toEqual(['subscriber', ['opinion', 'lead', 'live']])
  })
})

describe('the timeline’s layout', () => {
  it('is one the kit can place, the page the app shows as a timeline getting it', () => {
    expect(validateLayout(exampleKit, timelineLayout, { definitions: widgets })).toEqual([])
    expect([pickLayout(layouts, reading({ view: 'timeline' }))?.id, pickLayout(layouts, reading({ view: 'front' }))?.id]).toEqual([
      'timeline',
      'front',
    ])
  })

  it('opens with the search, a story with a picture, the day’s edition, live coverage and a catch-up strip, then a wide column and a narrow one taking the stories in turn', () => {
    const timeline = placed({ subscriber: false }, timelineLayout)
    expect(timeline.slice(0, 9)).toEqual([
      ['search', ['search']],
      ['lead', ['waterfront']],
      ['edition', ['latest-edition']],
      ['live', ['storm-live']],
      ['catch-up', ['catch-up']],
      ['main', ['rail-strike']],
      ['aside', ['coast-gallery']],
      ['main', ['morning-brief']],
      ['aside', ['open-studios']],
    ])
    expect(timeline.flatMap(([, items]) => items).sort()).toEqual(samples.map((sample) => sample.id).sort())
  })

  it('puts the day’s edition first for a subscriber', () => {
    expect(resolveLayout(timelineLayout, reading({ subscriber: true })).layout.sections[0]!.slots.map((slot) => slot.id)).toEqual([
      'search',
      'edition',
      'lead',
      'live',
      'catch-up',
    ])
  })
})
