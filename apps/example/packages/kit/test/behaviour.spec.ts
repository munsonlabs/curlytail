import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { developmentBridge } from 'example-bridge'
import type { Story } from 'example-bridge'
import { exampleKit } from 'example-kit'

const tapping = (action: string): Definition => ({
  version: 2,
  id: 'trying',
  root: { id: 'tap', type: 'Button', props: { label: 'Tap' }, on: { click: action } },
})

function aReader(subscriber = false) {
  const tracked: [string, unknown][] = []
  const bridge = developmentBridge({ subscriber, track: (name, detail) => tracked.push([name, detail]) })
  return { bridge, tracked }
}

const tap = async (action: string, data: Story, context: unknown) => {
  await mount(Widget, { props: { kit: exampleKit, definition: tapping(action), data, context } })
    .get('button')
    .trigger('click')
  await flushPromises()
}

const LOCKED_PODCAST: Story = { id: 'river-hour', kind: 'podcast', headline: 'The river hour', locked: true }

describe('the paywall', () => {
  it('lets a reader save, share and follow a locked story, but not have it', async () => {
    const { bridge } = aReader()
    const play = vi.spyOn(bridge, 'play')
    await tap('actions.toggleSave', LOCKED_PODCAST, bridge)
    expect([...bridge.saved]).toEqual(['river-hour'])
    vi.spyOn(bridge, 'mayView').mockResolvedValue(false)
    await tap('podcast.togglePlay', LOCKED_PODCAST, bridge)
    expect(play).not.toHaveBeenCalled()
  })

  it('asks the app about a locked story with no screen of its own, going on when it says the reader may', async () => {
    const { bridge } = aReader()
    const asked = vi.spyOn(bridge, 'mayView')
    const play = vi.spyOn(bridge, 'play')
    await tap('podcast.togglePlay', LOCKED_PODCAST, bridge)
    expect([asked.mock.calls, play.mock.calls]).toEqual([[['river-hour']], [['river-hour']]])
  })
})

describe('the app’s analytics', () => {
  it('hear a tap the paywall stopped, and the paywall hit for its story', async () => {
    const { bridge, tracked } = aReader()
    await tap('actions.open', { id: 'budget', kind: 'news', headline: 'The budget', locked: true }, bridge)
    expect(tracked).toEqual([
      ['story-tapped', { widget: 'trying', story: 'budget', action: 'actions.open', blocked: true }],
      ['paywall-hit', { story: 'budget' }],
    ])
  })
})

describe('a feed a widget fetches', () => {
  it('is read as the page’s own stories, every address in it made whole against the feed', async () => {
    vi.stubGlobal('fetch', async () =>
      Response.json({
        stories: [{ id: 'quay', kind: 'news', headline: 'Quay works begin', image: '../pictures/quay.jpg' }, { headline: 'Not a story' }],
      }),
    )
    const definition: Definition = {
      version: 2,
      id: 'trying',
      fetch: { more: { url: 'https://feeds.example.com/news/quay.json', reader: 'feed' } },
      root: {
        id: 'list',
        type: 'Repeat',
        bind: { items: 'fetch.more.data' },
        children: [{ id: 'picture', type: 'Text', bind: { text: 'item.image' } }],
      },
    }
    const drawn = mount(Widget, { props: { kit: exampleKit, definition, data: LOCKED_PODCAST } })
    await vi.waitFor(() =>
      expect(drawn.findAll('[data-node-id="picture"]').map((each) => each.text())).toEqual(['https://feeds.example.com/pictures/quay.jpg']),
    )
    vi.unstubAllGlobals()
  })
})
