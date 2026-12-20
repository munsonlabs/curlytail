import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { developmentBridge, putOnPage, startBridge } from 'example-bridge'
import type { BridgeMessage, Story } from 'example-bridge'

const STORY: Story = { id: 'ferry', kind: 'news', headline: 'Night ferry returns for the summer' }
const page = (search = '', exampleNative?: object) =>
  ({ location: { href: `https://news.example.com/front.html${search}`, search }, exampleNative }) as never

afterEach(() => (vi.unstubAllGlobals(), vi.unstubAllEnvs()))

describe('the app’s bridge', () => {
  it('takes the native side’s publication, reader and stories, and sends it each open, save and track', async () => {
    const sent: BridgeMessage[] = []
    const native = {
      publication: 'example-north',
      subscriber: true,
      stories: [STORY],
      saved: ['ferry'],
      send: (message: BridgeMessage) => sent.push(message),
    }
    const bridge = await startBridge({ page: page('', native) })
    expect([bridge.publication, bridge.subscriber, bridge.stories, [...bridge.saved]]).toEqual(['example-north', true, [STORY], ['ferry']])
    bridge.openStory('ferry')
    bridge.toggleSave('ferry')
    bridge.track('view', { story: 'ferry' })
    expect(sent).toEqual([
      { type: 'open', id: 'ferry' },
      { type: 'save', id: 'ferry', saved: false },
      { type: 'track', name: 'view', story: 'ferry' },
    ])
  })

  it('reads the stories and editions of the live domain its address names in a browser, as the native side would', async () => {
    const asked: string[] = []
    const editions = [{ id: 'monday', title: 'Monday' }]
    vi.stubGlobal('fetch', async (url: URL) => (asked.push(url.href), Response.json({ stories: [STORY], editions })))
    const bridge = await startBridge({ page: page('?live_domain=https://cdn.example.com/news&publication=example-south&subscriber&view=front') })
    expect(asked).toEqual(['https://cdn.example.com/news/feed.json', 'https://cdn.example.com/news/editions.json'])
    expect([bridge.publication, bridge.view, bridge.subscriber, bridge.stories, bridge.editions]).toEqual([
      'example-south',
      'front',
      true,
      [STORY],
      editions,
    ])
  })

  it('reads the page’s own samples when its address names no live domain, and has no stories when they can’t be read', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }))
    const bridge = await startBridge({ page: page() })
    expect([bridge.publication, bridge.view, bridge.subscriber, bridge.stories, bridge.editions]).toEqual([undefined, 'timeline', false, [], []])
  })

  it('reads only its own samples in a built page, whatever live domain its address names', async () => {
    const asked: string[] = []
    vi.stubGlobal('fetch', async (url: URL) => (asked.push(url.href), new Response('', { status: 404 })))
    vi.stubEnv('DEV', false)
    await startBridge({ page: page('?live_domain=https://elsewhere.example.com/news') })
    expect(asked).toEqual(['https://news.example.com/samples/feed.json', 'https://news.example.com/samples/editions.json'])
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

  it('is put on the page it starts on, as window.exampleBridge, for the page’s other scripts', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }))
    const onPage = page() as { exampleBridge?: unknown }
    const bridge = await startBridge({ page: onPage as never })
    expect(onPage.exampleBridge).toBe(bridge)
    expect(putOnPage(developmentBridge())).toBe(globalThis.exampleBridge)
    delete globalThis.exampleBridge
  })
})

describe('a feed read a page at a time', () => {
  const FERRY: Story = { id: 'ferry-2', kind: 'news', headline: 'The ferry’s second summer' }
  const PIER: Story = { id: 'pier', kind: 'news', headline: 'The pier reopens' }
  const PAGES: Record<string, object> = {
    'https://cdn.example.com/news/feed.json': { stories: [STORY], next: 'feed-2.json' },
    'https://cdn.example.com/news/feed-2.json': { stories: [FERRY], next: 'https://cdn.example.com/news/feed-3.json' },
    'https://cdn.example.com/news/feed-3.json': { stories: [PIER] },
  }

  async function reading(pages = PAGES) {
    const asked: string[] = []
    vi.stubGlobal('fetch', async (url: URL) => {
      asked.push(url.href)
      const page = pages[url.href]
      return page ? Response.json(page) : new Response('', { status: 404 })
    })
    const bridge = await startBridge({ page: page('?live_domain=https://cdn.example.com/news') })
    return { bridge, asked: () => asked.filter((address) => address.includes('/feed')) }
  }

  const doneLoading = (bridge: { loadingMore: boolean }) => vi.waitFor(() => expect(bridge.loadingMore).toBe(false))

  it('starts with the first page, and says there’s more when it names a next', async () => {
    const { bridge, asked } = await reading()
    expect([bridge.stories, bridge.more, bridge.loadingMore, asked()]).toEqual([[STORY], true, false, ['https://cdn.example.com/news/feed.json']])
  })

  it('adds the next page when asked, its address read from where the last was, once at a time', async () => {
    const { bridge, asked } = await reading()
    bridge.loadMore()
    bridge.loadMore()
    expect(bridge.loadingMore).toBe(true)
    await doneLoading(bridge)
    expect([bridge.stories, bridge.more, bridge.loadingMore]).toEqual([[STORY, FERRY], true, false])
    expect(asked().slice(1)).toEqual(['https://cdn.example.com/news/feed-2.json'])
  })

  it('stops at the last page, asking for nothing more', async () => {
    const { bridge, asked } = await reading()
    bridge.loadMore()
    await doneLoading(bridge)
    bridge.loadMore()
    await doneLoading(bridge)
    bridge.loadMore()
    expect([bridge.stories.map((story) => story.id), bridge.more, bridge.loadingMore]).toEqual([['ferry', 'ferry-2', 'pier'], false, false])
    expect(asked()).toHaveLength(3)
  })

  it('keeps what it has when a page can’t be read, and says it stalled until the page asks again', async () => {
    const { bridge } = await reading({ 'https://cdn.example.com/news/feed.json': { stories: [STORY], next: 'gone.json' } })
    bridge.loadMore()
    await doneLoading(bridge)
    expect([bridge.stories, bridge.more, bridge.loadingMore, bridge.stalled]).toEqual([[STORY], true, false, true])
    bridge.loadMore()
    expect([bridge.loadingMore, bridge.stalled]).toEqual([true, false])
  })

  it('keeps a story added to the calendar once the next page comes', async () => {
    const { bridge } = await reading()
    bridge.addToCalendar('ferry')
    bridge.loadMore()
    await doneLoading(bridge)
    expect(bridge.stories.map((story) => [story.id, !!story.inCalendar])).toEqual([
      ['ferry', true],
      ['ferry-2', false],
    ])
    expect(bridge.stalled).toBe(false)
  })
})

describe('what the native side tells the page', () => {
  it('changes what the bridge holds, and is heard by whoever listens', async () => {
    let tell: (update: never) => void = () => {}
    const bridge = await startBridge({
      page: page('', { publication: 'example', subscriber: false, stories: [], saved: [], send: () => {}, listen: (heard: never) => (tell = heard) }),
    })
    const heard: unknown[] = []
    const stop = bridge.on('subscriber', (update) => heard.push(update))
    tell({ type: 'subscriber', subscriber: true } as never)
    tell({ type: 'stories', stories: [STORY] } as never)
    tell({ type: 'saved', ids: ['ferry'] } as never)
    tell({ type: 'strings', strings: { follow: 'Follow' } } as never)
    stop()
    tell({ type: 'subscriber', subscriber: false } as never)
    expect([bridge.subscriber, bridge.stories, [...bridge.saved], bridge.strings]).toEqual([false, [STORY], ['ferry'], { follow: 'Follow' }])
    expect(heard).toEqual([{ type: 'subscriber', subscriber: true }])
  })

  it('places a download only for an edition the page has listed', () => {
    const bridge = developmentBridge({ editions: [{ id: 'monday', title: 'Monday' }] })
    bridge.receive({ type: 'download', edition: 'monday', progress: 0.5, state: 'downloading' })
    bridge.receive({ type: 'download', edition: 'sunday', progress: 1, state: 'idle' })
    expect(bridge.downloads).toEqual({ monday: { progress: 0.5, state: 'downloading' } })
  })
})

describe('the pretend native side', () => {
  it('plays one story at a time, pausing the one playing when it’s played again', async () => {
    const bridge = developmentBridge()
    bridge.play('tide-podcast')
    await vi.waitFor(() => expect(bridge.playing).toBe('tide-podcast'))
    bridge.play('tide-podcast')
    await vi.waitFor(() => expect(bridge.playing).toBeUndefined())
  })

  it('follows and unfollows terms, at once on the page and kept by the native side', async () => {
    const bridge = developmentBridge({ followed: { teams: ['Waterfront Rovers'] } })
    bridge.follow({ teams: ['Quay United'] }, true)
    expect(bridge.followed).toEqual({ teams: ['Waterfront Rovers', 'Quay United'] })
    bridge.follow({ teams: ['Waterfront Rovers', 'Quay United'] }, false)
    await vi.waitFor(() => expect(bridge.followed).toEqual({}))
  })

  it('downloads an edition a twentieth at a time, then has it', async () => {
    vi.useFakeTimers()
    const bridge = developmentBridge({ editions: [{ id: 'monday', title: 'Monday' }], downloadStep: 10 })
    bridge.downloadEdition('monday')
    await vi.advanceTimersByTimeAsync(100)
    expect(bridge.downloads.monday).toEqual({ progress: 0.5, state: 'downloading' })
    await vi.advanceTimersByTimeAsync(100)
    expect(bridge.downloads.monday).toEqual({ progress: 1, state: 'idle' })
    vi.useRealTimers()
  })

  it('answers whether a reader may view a locked story, and an embed’s address as it is', async () => {
    const bridge = developmentBridge()
    expect([await bridge.mayView('tide-podcast'), await bridge.rewriteAddress('https://maps.example.com/waterfront')]).toEqual([
      true,
      'https://maps.example.com/waterfront',
    ])
  })
})
