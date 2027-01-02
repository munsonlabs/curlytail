import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { retiredUses, validateDefinition, withComponents } from '@curlytail/core/editing'
import { matchDefinition } from '@curlytail/core/definitions'
import { developmentBridge } from 'example-bridge'
import type { Bridge, Story } from 'example-bridge'
import { exampleKit, samples, widgets } from 'example-kit'

const story = (id: string) => samples.find((sample) => sample.id === id)!

function aReader(subscriber = false) {
  const opened: string[] = []
  const tracked: [string, Record<string, unknown> | undefined][] = []
  const bridge = developmentBridge({ subscriber, open: (id) => opened.push(id), track: (name, detail) => tracked.push([name, detail]) })
  return { bridge, opened, tracked }
}

const IDS = [
  'article-card',
  'opinion-card',
  'live-blog',
  'live-updates',
  'video-tile',
  'webcam-card',
  'notice-card',
  'tide-times',
  'gallery-card',
  'podcast-row',
  'event-card',
  'pull-quote',
  'section-header',
  'external-link',
  'term',
  'follow',
  'search',
  'group',
  'catch-up',
  'carousel',
  'feed',
  'edition',
  'storefront',
  'iframe',
  'inline-html',
  'social-post',
  'advert',
  'media-card',
  'meta-row',
  'chips',
  'date-tile',
  'band',
  'story-card',
  'story-band',
  'edition-card',
  'media-frame',
]

const withTheComponents = withComponents(exampleKit, widgets)

const drawn = (data: Story, bridge: Bridge) => mount(Widget, { props: { kit: exampleKit, definitions: widgets, data, context: bridge } })

describe('the example’s kit', () => {
  it('has widgets that draw with it, every one without a problem', () => {
    const problems = widgets.map((widget) => [widget.id, validateDefinition(withTheComponents, widget)])
    expect(problems.map(([id]) => id)).toEqual(IDS)
    expect(problems.filter(([, found]) => found.length)).toEqual([])
  })

  it('has a widget for each kind of story the app has', () => {
    const byKind = new Map(samples.map((sample) => [sample.kind, matchDefinition(sample, widgets)?.id]))
    expect(Object.fromEntries(byKind)).toEqual({
      news: 'article-card',
      live: 'live-blog',
      gallery: 'gallery-card',
      podcast: 'podcast-row',
      event: 'event-card',
      quote: 'pull-quote',
      video: 'video-tile',
      opinion: 'opinion-card',
      'live-updates': 'live-updates',
      feed: 'feed',
      section: 'section-header',
      group: 'group',
      'catch-up': 'catch-up',
      carousel: 'carousel',
      link: 'external-link',
      term: 'term',
      follow: 'follow',
      advert: 'advert',
      iframe: 'iframe',
      social: 'social-post',
      html: 'inline-html',
      search: 'search',
      webcam: 'webcam-card',
      notice: 'notice-card',
      tides: 'tide-times',
      photo: 'gallery-card',
      edition: 'edition',
      storefront: 'storefront',
    })
    const widgetsDrawn = new Set(samples.map((sample) => matchDefinition(sample, widgets)?.id))
    expect(widgets.filter((widget) => widget.match && !widgetsDrawn.has(widget.id))).toEqual([])
  })

  it('opens and saves a story through the app’s bridge', async () => {
    const { bridge, opened } = aReader()
    const card = drawn(story('waterfront'), bridge)
    await card.get('[data-node-id="card"]').trigger('click')
    await card.get('.footer-actions-save').trigger('click')
    expect([opened, [...bridge.saved]]).toEqual([['waterfront'], ['waterfront']])
  })

  it('opens a locked story only for a subscriber, and tells the app’s analytics the paywall stopped it', async () => {
    const reader = aReader()
    await drawn(story('orchestra'), reader.bridge).get('[data-node-id="card"]').trigger('click')
    expect(reader.opened).toEqual([])
    expect(reader.tracked).toContainEqual(['story-tapped', { widget: 'article-card', story: 'orchestra', action: 'actions.open', blocked: true }])
    const subscriber = aReader(true)
    await drawn(story('orchestra'), subscriber.bridge).get('[data-node-id="card"]').trigger('click')
    expect(subscriber.opened).toEqual(['orchestra'])
  })

  it('says Live for live coverage, and an opinion’s writer as its kicker', () => {
    const { bridge } = aReader()
    const kicker = (id: string) => drawn(story(id), bridge).get('.kicker')
    expect([kicker('storm-live').text(), kicker('storm-live').classes('is-live')]).toEqual(['Live', true])
    expect([kicker('cycle-lanes').text(), kicker('cycle-lanes').classes('is-opinion')]).toEqual(['Tom Achebe', true])
    expect(kicker('waterfront').text()).toBe('City')
  })

  it('looks like the timeline, light and dark, with a serif look to switch to', () => {
    expect(exampleKit.themes.map((theme) => [theme.id, theme.dark ?? theme.scheme])).toEqual([
      ['timeline', 'timeline-dark'],
      ['timeline-dark', 'dark'],
      ['serif', 'serif-dark'],
      ['serif-dark', 'dark'],
    ])
    expect(exampleKit.themes[0]!.values['font-heading']).toMatch(/sans-serif$/)
    expect(exampleKit.themes[2]!.values['font-heading']).toMatch(/ serif$/)
  })
})

describe('the kit’s embeds, video and fetch', () => {
  const { bridge } = aReader()

  it('draws a video on the story card, its picture the poster, and a live page in the library’s media frame', () => {
    const video = drawn(story('tide-clip'), bridge)
    expect(video.get('[data-node-id="title"]').text()).toBe('Watch: the king tide floods the promenade')
    expect(video.get('[data-node-id="player"] .w-video-poster').attributes('style')).toContain('seed/tide/')
    const webcam = drawn(story('river-cam'), bridge)
    expect(webcam.get('[data-nested-node-id="frame-kicker"]').text()).toBe('City')
    expect(webcam.get('iframe[data-node-id="view"]').attributes()).toMatchObject({
      src: 'https://cams.example.com/waterfront-mouth',
      title: 'The river mouth, live',
    })
  })

  it('draws a notice’s HTML, its emphasis and links kept', async () => {
    const notice = drawn(story('river-notice'), bridge)
    await vi.waitFor(() => expect(notice.get('[data-node-id="notice"] strong').text()).toBe('north quay'))
    expect(notice.get('[data-node-id="notice"] a').attributes('href')).toBe('https://news.example.com/notices')
  })

  it('fetches today’s tides from the address the story gives, and says so when they aren’t in', async () => {
    const tides = drawn(story('tides-today'), bridge)
    await vi.waitFor(() => expect(tides.get('[data-node-id="high"]').text()).toBe('High water 07:12'))
    expect(tides.get('[data-node-id="low"]').text()).toBe('Low water 13:25')
    const missing = drawn({ ...story('tides-today'), tides: 'https://tides.example.com/nowhere.json' }, bridge)
    await flushPromises()
    await vi.waitFor(() => expect(missing.get('[data-node-id="missing"]').text()).toBe('Tide times aren’t in yet.'))
  })
})

describe('the retired Section label', () => {
  const published: Definition = {
    version: 2,
    id: 'old-card',
    name: 'Old card',
    match: [{ path: 'kind', op: 'equals', value: 'news' }],
    root: { id: 'card', type: 'Card', children: [{ id: 'label', type: 'SectionLabel', bind: { text: 'story.section' } }] },
  }

  it('still draws what was published with it', () => {
    expect(
      mount(Widget, { props: { kit: exampleKit, definition: published, data: story('waterfront') } })
        .get('.kicker')
        .text(),
    ).toBe('City')
  })

  it('is warned of, and named where it’s used, with Kicker in its place', () => {
    expect(validateDefinition(exampleKit, published)).toEqual([
      { nodeId: 'label', severity: 'warning', message: 'Section label is retired: it still draws, but use Kicker instead.' },
    ])
    expect(retiredUses(exampleKit, [...widgets, published])).toEqual([
      { id: 'old-card', name: 'Old card', nodeId: 'label', type: 'SectionLabel', block: 'Section label', replacement: 'Kicker' },
    ])
  })
})
