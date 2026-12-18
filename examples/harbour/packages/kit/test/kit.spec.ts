import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { matchDefinition, validateDefinition } from '@curlytail/core/editing'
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

const drawn = (data: HeraldStory, bridge: HeraldBridge) => mount(Widget, { props: { kit: harbourKit, definitions: widgets, data, context: bridge } })

describe('the Herald’s kit', () => {
  it('has widgets that draw with it, every one without a problem', () => {
    expect(widgets.map((widget) => [widget.id, validateDefinition(harbourKit, widget)])).toEqual([
      ['story-card', []],
      ['live-card', []],
      ['opinion-card', []],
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
