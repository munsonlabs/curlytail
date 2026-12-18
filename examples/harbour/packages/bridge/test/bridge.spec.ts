import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { developmentBridge, startBridge } from 'harbour-bridge'
import type { HeraldMessage, HeraldStory } from 'harbour-bridge'

const STORY: HeraldStory = { id: 'ferry', kind: 'news', headline: 'Night ferry returns for the summer' }
const page = (search = '', heraldNative?: object) =>
  ({ location: { href: `https://herald.example.com/front.html${search}`, search }, heraldNative }) as never

afterEach(() => vi.unstubAllGlobals())

describe('the Herald’s bridge', () => {
  it('takes the native side’s publication, reader and stories, and sends it each open, save and track', async () => {
    const sent: HeraldMessage[] = []
    const native = {
      publication: 'herald-north',
      subscriber: true,
      stories: [STORY],
      saved: ['ferry'],
      send: (message: HeraldMessage) => sent.push(message),
    }
    const bridge = await startBridge({ page: page('', native) })
    expect([bridge.publication, bridge.subscriber, bridge.stories, [...bridge.saved]]).toEqual(['herald-north', true, [STORY], ['ferry']])
    bridge.openStory('ferry')
    bridge.toggleSave('ferry')
    bridge.track('view', { story: 'ferry' })
    expect(sent).toEqual([
      { type: 'open', id: 'ferry' },
      { type: 'save', id: 'ferry', saved: false },
      { type: 'track', name: 'view', story: 'ferry' },
    ])
  })

  it('reads the stories of the live domain its address names in a browser, as the native side would', async () => {
    const asked: string[] = []
    vi.stubGlobal('fetch', async (url: URL) => (asked.push(url.href), Response.json({ stories: [STORY] })))
    const bridge = await startBridge({ page: page('?live_domain=https://cdn.example.com/herald&publication=herald-south&subscriber') })
    expect(asked).toEqual(['https://cdn.example.com/herald/feed.json'])
    expect([bridge.publication, bridge.subscriber, bridge.stories]).toEqual(['herald-south', true, [STORY]])
  })

  it('reads the page’s own samples when its address names no live domain, and has no stories when they can’t be read', async () => {
    const asked: string[] = []
    vi.stubGlobal('fetch', async (url: URL) => (asked.push(url.href), new Response('', { status: 404 })))
    const bridge = await startBridge({ page: page() })
    expect(asked).toEqual(['https://herald.example.com/samples/feed.json'])
    expect([bridge.publication, bridge.subscriber, bridge.stories]).toEqual(['herald', false, []])
  })

  it('keeps saves on the page and opens through the page with no native side', () => {
    const opened: string[] = []
    const bridge = developmentBridge({ open: (id) => opened.push(id) })
    bridge.toggleSave('ferry')
    bridge.openStory('ferry')
    expect([[...bridge.saved], opened]).toEqual([['ferry'], ['ferry']])
    bridge.toggleSave('ferry')
    expect(bridge.saved.size).toBe(0)
  })
})
