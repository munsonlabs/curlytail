import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { Widget } from '@curlytail/core'
import { placeItems, resolveLayout, validateLayout } from '@curlytail/core/editing'
import { frontLayout, harbourKit, samples, widgets } from 'harbour-kit'
import app from 'harbour-kit/studio'
import { storyPageWidgets } from 'harbour-kit/story-page'

const reading = (context: Record<string, unknown>) => (path: string) => context[path.replace(/^app\./, '')]
const placed = (context: Record<string, unknown>) =>
  placeItems(resolveLayout(frontLayout, reading(context)).layout, samples, { definitions: widgets }).map(({ slot, items }) => [
    slot.id,
    items.map((item) => item.id),
  ])

describe('the kit’s studio entry', () => {
  it('is the app a studio edits the Herald’s libraries with, on a bridge with no native side', () => {
    expect(app).toMatchObject({ id: 'harbour', name: 'Harbour Herald', kit: harbourKit, samples, widgets, layouts: [frontLayout] })
    expect(app.sampleKey!(samples[0])).toBe('night-ferry')
    expect(app.context).toMatchObject({ publication: 'herald', subscriber: false, stories: [] })
  })

  it('has the story page, its header and body drawing a story with the kit', () => {
    const [page] = app.webviews!
    expect([page!.id, page!.parts]).toEqual(['story-page', { header: 'story-page-header', body: 'story-page-body' }])
    const drawn = mount(Widget, { props: { kit: harbourKit, definitions: storyPageWidgets, data: samples[0], context: app.context } })
    expect(drawn.get('[data-node-id="headline"]').text()).toBe('Night ferry returns for the summer after a two-year gap')
  })
})

describe('the front page’s layout', () => {
  it('is one the kit can place', () => {
    expect(validateLayout(harbourKit, frontLayout, { definitions: widgets })).toEqual([])
  })

  it('leads with a story with a picture, live coverage and an opinion beside it, then three a row', () => {
    expect(placed({ subscriber: false })).toEqual([
      ['lead', ['night-ferry']],
      ['live', ['storm-watch']],
      ['opinion', ['lighthouse-view']],
      ['left', ['fish-market']],
      ['middle', ['rowing-club']],
      ['right', ['council-budget']],
      ['left', ['tide-tables']],
      ['middle', ['regatta-film']],
      ['right', ['harbour-cam']],
      ['left', ['harbour-notice']],
      ['middle', ['tides-today']],
    ])
  })

  it('puts the opinion first for a subscriber', () => {
    const subscriber = resolveLayout(frontLayout, reading({ subscriber: true }))
    expect([subscriber.variant, subscriber.layout.sections[0]!.slots.map((slot) => slot.id)]).toEqual(['subscriber', ['opinion', 'lead', 'live']])
  })
})
