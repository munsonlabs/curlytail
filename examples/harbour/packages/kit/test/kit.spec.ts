import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { matchDefinition, retiredUses, validateDefinition, withComponents } from '@curlytail/core/editing'
import { developmentBridge } from 'harbour-bridge'
import type { HeraldBridge, HeraldStory } from 'harbour-bridge'
import { harbourKit, samples, widgets } from 'harbour-kit'

const story = (id: string) => samples.find((sample) => sample.id === id)!

function aReader(subscriber = false) {
  const opened: string[] = []
  const tracked: [string, Record<string, unknown> | undefined][] = []
  const bridge = developmentBridge({ subscriber, open: (id) => opened.push(id), track: (name, detail) => tracked.push([name, detail]) })
  return { bridge, opened, tracked }
}

const withTheComponents = withComponents(harbourKit, widgets)

const drawn = (data: HeraldStory, bridge: HeraldBridge) => mount(Widget, { props: { kit: harbourKit, definitions: widgets, data, context: bridge } })

describe('the Herald’s kit', () => {
  it('has widgets that draw with it, every one without a problem', () => {
    expect(widgets.map((widget) => [widget.id, validateDefinition(withTheComponents, widget)])).toEqual([
      ['story-card', []],
      ['live-card', []],
      ['opinion-card', []],
      ['video-card', []],
      ['webcam-card', []],
      ['notice-card', []],
      ['tide-times', []],
      ['media-frame', []],
    ])
  })

  it('has a widget for each kind of story the app has', () => {
    expect(samples.map((sample) => [sample.kind, matchDefinition(sample, widgets)?.id])).toEqual([
      ['news', 'story-card'],
      ['live', 'live-card'],
      ['opinion', 'opinion-card'],
      ['news', 'story-card'],
      ['news', 'story-card'],
      ['news', 'story-card'],
      ['news', 'story-card'],
      ['video', 'video-card'],
      ['webcam', 'webcam-card'],
      ['notice', 'notice-card'],
      ['tides', 'tide-times'],
    ])
  })

  it('opens and saves a story through the app’s bridge', async () => {
    const { bridge, opened } = aReader()
    const card = drawn(story('night-ferry'), bridge)
    await card.get('[data-node-id="card"]').trigger('click')
    await card.get('[data-node-id="save"]').trigger('click')
    expect([opened, [...bridge.saved]]).toEqual([['night-ferry'], ['night-ferry']])
  })

  it('opens a locked story only for a subscriber, and tells the app’s analytics the paywall stopped it', async () => {
    const reader = aReader()
    await drawn(story('council-budget'), reader.bridge).get('[data-node-id="card"]').trigger('click')
    expect(reader.opened).toEqual([])
    expect(reader.tracked).toContainEqual(['story-tapped', { widget: 'story-card', story: 'council-budget', action: 'actions.open', blocked: true }])
    const subscriber = aReader(true)
    await drawn(story('council-budget'), subscriber.bridge).get('[data-node-id="card"]').trigger('click')
    expect(subscriber.opened).toEqual(['council-budget'])
  })

  it('says Live for live coverage, and an opinion’s writer as its kicker', () => {
    const { bridge } = aReader()
    const kicker = (id: string) => drawn(story(id), bridge).get('.kicker')
    expect([kicker('storm-watch').text(), kicker('storm-watch').classes('is-live')]).toEqual(['Live', true])
    expect([kicker('lighthouse-view').text(), kicker('lighthouse-view').classes('is-opinion')]).toEqual(['Mara Quill', true])
    expect(kicker('night-ferry').text()).toBe('Harbour')
  })

  it('looks like the Herald, light and dark, its headlines in a serif', () => {
    expect(harbourKit.themes.map((theme) => [theme.id, theme.dark ?? theme.scheme])).toEqual([
      ['herald', 'herald-dark'],
      ['herald-dark', 'dark'],
    ])
    expect(harbourKit.themes[0]!.values['font-heading']).toMatch(/serif$/)
  })
})

describe('the Herald’s embeds, video and fetch', () => {
  const { bridge } = aReader()

  it('draws a video and a live page each in the library’s media frame, its kicker and headline over them', () => {
    const video = drawn(story('regatta-film'), bridge)
    expect(video.get('[data-node-id="frame"]').text()).toContain('Watch: the regatta’s closing race, from the harbour wall')
    expect(video.get('[data-node-id="player"] .w-video-poster').attributes('style')).toContain('herald-regatta')
    const webcam = drawn(story('harbour-cam'), bridge)
    expect(webcam.get('[data-nested-node-id="frame-kicker"]').text()).toBe('Harbour')
    expect(webcam.get('iframe[data-node-id="view"]').attributes()).toMatchObject({
      src: 'https://cams.example.com/harbour-mouth',
      title: 'The harbour mouth, live',
    })
  })

  it('draws a notice’s HTML, its emphasis and links kept', async () => {
    const notice = drawn(story('harbour-notice'), bridge)
    await vi.waitFor(() => expect(notice.get('[data-node-id="notice"] strong').text()).toBe('north quay'))
    expect(notice.get('[data-node-id="notice"] a').attributes('href')).toBe('https://herald.example.com/notices')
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
      mount(Widget, { props: { kit: harbourKit, definition: published, data: story('night-ferry') } })
        .get('.kicker')
        .text(),
    ).toBe('Harbour')
  })

  it('is warned of, and named where it’s used, with Kicker in its place', () => {
    expect(validateDefinition(harbourKit, published)).toEqual([
      { nodeId: 'label', severity: 'warning', message: 'Section label is retired: it still draws, but use Kicker instead.' },
    ])
    expect(retiredUses(harbourKit, [...widgets, published])).toEqual([
      { id: 'old-card', name: 'Old card', nodeId: 'label', type: 'SectionLabel', block: 'Section label', replacement: 'Kicker' },
    ])
  })
})
