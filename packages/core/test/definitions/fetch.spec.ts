import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Definition, KitOptions } from '@curlytail/core'
import { fetchSpecUrl, hasErrors, validateDefinition, valuesInScope } from '@curlytail/core/editing'
// Which addresses are fetched, and a fetch's own sentences, apart from the rest of a widget's.

enableAutoUnmount(afterEach)
afterEach(() => vi.useRealTimers())

const match = { entry: { team: 'Leeds United', endpoint: 'https://feeds.example.com/live' } }

const scores: Definition = {
  version: 2,
  id: 'scores',
  fetch: { scores: { url: 'https://api.example.com/scores?team={{entry.team}}' } },
  root: {
    id: 'root',
    type: 'Stack',
    children: [
      { id: 'waiting', type: 'Text', if: 'fetch.scores.loading', props: { text: 'Loading' } },
      { id: 'home', type: 'Text', bind: { text: 'fetch.scores.data.home.name' } },
      { id: 'oops', type: 'Text', if: 'fetch.scores.failed', props: { text: 'No scores' } },
    ],
  },
}

const answering = (answer: (url: string) => unknown, options: KitOptions = {}) =>
  createKit({ fetch: vi.fn(async (url: string) => ({ ok: true, status: 200, json: async () => answer(url) })), ...options })
const fetchProblems = (definition: Definition, kit = createKit()) => validateDefinition(kit, definition).filter((problem) => problem.fetch)
const messages = (fetch: unknown, kit = createKit()) => fetchProblems({ ...scores, fetch } as Definition, kit).map((problem) => problem.message)
const text = (wrapper: ReturnType<typeof mount>, id: string) => wrapper.find(`[data-node-id="${id}"]`)

describe('a fetch’s URL', () => {
  it('fills a typed one’s {{paths}} from the data, encoded, and nothing where there’s none', () => {
    expect(fetchSpecUrl(scores.fetch!.scores, match)).toBe('https://api.example.com/scores?team=Leeds%20United')
    expect(fetchSpecUrl({ url: 'https://api.example.com/{{entry.missing}}' }, match)).toBe('https://api.example.com/')
  })

  it('uses a bound one as the data gives it, and none when the data has none', () => {
    expect(fetchSpecUrl({ bind: { url: 'entry.endpoint' } }, match)).toBe('https://feeds.example.com/live')
    expect(fetchSpecUrl({ bind: { url: 'entry.nothing' } }, match)).toBeUndefined()
  })

  it('is fetched only when it’s a whole http, https or data URL', () => {
    const isFetchable = (url: string) => !messages({ scores: { url } }).length
    expect(['https://api.example.com/x?team={{entry.team}}', 'http://api.example.com', 'data:application/json,{}'].map(isFetchable)).toEqual([
      true,
      true,
      true,
    ])
    expect(['/relative', 'javascript:alert(1)', 'api.example.com/x', '{{entry.endpoint}}'].map(isFetchable)).toEqual([false, false, false, false])
  })
})

describe('a fetch’s problems', () => {
  it('are its name, its URL, how often it fetches again, and a reader the kit hasn’t got', () => {
    expect(messages({ scores: { url: 'https://api.example.com', refreshSeconds: 30 } })).toEqual([])
    expect(messages({ 'my-feed': { url: 'https://api.example.com' } })).toEqual([
      'Fetch "my-feed" needs a name of letters and digits, starting with a letter',
    ])
    expect(messages({ scores: {} })).toEqual(['Fetch "scores" needs a URL'])
    expect(messages({ scores: { url: '/relative' } })).toEqual(['Fetch "scores" needs a whole http or https URL, not "/relative"'])
    expect(messages({ scores: { url: 'https://api.example.com', refreshSeconds: 1 } })).toEqual([
      'Fetch "scores" fetches again every 1 seconds: make it 5 or more, or leave it out',
    ])
    expect(messages({ scores: { url: 'https://api.example.com', reader: 'feed' } })).toEqual([
      'Fetch "scores" reads through "feed", which the app hasn\'t got',
    ])
    expect(messages({ live: { url: 'https://api.example.com', bind: { url: 'entry.endpoint' } } })).toEqual([
      'Fetch "live" has a URL and a bound one: keep one',
    ])
    expect(messages({ live: { bind: { url: 'not a path!' } } })).toEqual(['Fetch "live" binds its URL to "not a path!", not a path into the data'])
  })

  it('each name the fetch they’re about', () => {
    const problems = fetchProblems({ ...scores, fetch: { scores: {}, live: { url: '/relative' } } } as Definition, createKit())
    expect(problems.map((problem) => problem.fetch)).toEqual(['scores', 'live'])
  })

  it('are a widget’s alone: a component has no fetch', () => {
    const component = { ...scores, kind: 'component' as const }
    expect(validateDefinition(createKit(), component).map((problem) => problem.message)).toContain(
      'A component has no "fetch": the widgets using it do',
    )
  })

  it('put each fetch in scope, so bindings to it check and one to a fetch it hasn’t don’t', () => {
    const kit = createKit()
    expect(valuesInScope(kit, scores, 'home').map((value) => value.path)).toEqual([
      'screen.size',
      'screen.width',
      'screen.landscape',
      'fetch.scores.data',
      'fetch.scores.loading',
      'fetch.scores.failed',
    ])
    expect(hasErrors(validateDefinition(kit, scores))).toBe(false)
    const other = { ...scores, root: { id: 'root', type: 'Text', bind: { text: 'fetch.other.data.x' } } }
    expect(validateDefinition(kit, other).map((problem) => problem.message)).toEqual(['"fetch.other.data.x" isn\'t in scope'])
  })
})

describe('a widget fetching', () => {
  it('says it’s loading while the fetch is out, then draws what came back', async () => {
    const kit = answering(() => ({ home: { name: 'Leeds' } }))
    const wrapper = mount(Widget, { props: { kit, definition: scores, data: match } })
    expect(text(wrapper, 'waiting').exists()).toBe(true)
    await flushPromises()
    expect([text(wrapper, 'waiting').exists(), text(wrapper, 'home').text()]).toEqual([false, 'Leeds'])
    expect(kit.fetch).toHaveBeenCalledWith('https://api.example.com/scores?team=Leeds%20United')
  })

  it('draws what reads its answer as a skeleton of its own shape while it’s out, a list as a few rows, nothing tappable', async () => {
    const kit = answering(() => ({ home: { name: 'Leeds' }, goals: [{ by: 'Ayling' }] }))
    const list: Definition = {
      ...scores,
      root: {
        ...scores.root,
        children: [
          ...scores.root.children!,
          {
            id: 'goals',
            type: 'Repeat',
            bind: { items: 'fetch.scores.data.goals' },
            children: [{ id: 'by', type: 'Text', bind: { text: 'item.by' } }],
          },
          { id: 'badge', type: 'Text', props: { text: 'Live' }, on: { click: 'app.open' } },
        ],
      },
    }
    const wrapper = mount(Widget, { props: { kit, definition: list, data: match } })
    const waiting = wrapper.findAll('.w-skeleton')
    expect(waiting.map((node) => node.attributes('data-node-id') ?? node.attributes('data-nested-node-id'))).toEqual(['home', 'by', 'by', 'by'])
    expect(waiting.every((node) => node.attributes('aria-hidden') === 'true' && node.text().trim() !== '')).toBe(true)
    expect([text(wrapper, 'waiting').exists(), text(wrapper, 'oops').exists(), text(wrapper, 'badge').classes('w-skeleton')]).toEqual([
      true,
      false,
      false,
    ])
    await flushPromises()
    expect([wrapper.findAll('.w-skeleton').length, text(wrapper, 'home').text(), wrapper.findAll('[data-node-id="by"]').length]).toEqual([
      0,
      'Leeds',
      1,
    ])
  })

  it('eases in what its answer fills once it lands, and nothing that never waited', async () => {
    const kit = answering(() => ({ home: { name: 'Leeds' } }))
    const wrapper = mount(Widget, { props: { kit, definition: scores, data: match } })
    await flushPromises()
    expect([text(wrapper, 'home').classes('w-answered'), text(wrapper, 'oops').exists()]).toEqual([true, false])
  })

  it('draws a whole widget as a skeleton when asked, before its data, telling no view', async () => {
    const track = vi.fn()
    const kit = createKit({ track })
    const card: Definition = { version: 2, id: 'card', root: { id: 'title', type: 'Text', bind: { text: 'story.headline' } } }
    const wrapper = mount(Widget, { props: { kit, definition: card, skeleton: true } })
    expect([wrapper.get('.w-root').attributes('aria-busy'), wrapper.get('.w-root').attributes('data-skeleton')]).toEqual(['true', 'true'])
    expect(text(wrapper, 'title').classes('w-skeleton')).toBe(true)
    await flushPromises()
    expect(track).not.toHaveBeenCalled()
  })

  it('stops saying it’s loading when its URL goes away before the answer comes', async () => {
    const kit = createKit({ fetch: vi.fn(() => new Promise<never>(() => {})) })
    const bound = { ...scores, fetch: { scores: { bind: { url: 'entry.endpoint' } } } }
    const data = reactive({ entry: { ...match.entry } as Partial<typeof match.entry> })
    const wrapper = mount(Widget, { props: { kit, definition: bound, data } })
    expect(text(wrapper, 'waiting').exists()).toBe(true)
    delete data.entry.endpoint
    await nextTick()
    expect(text(wrapper, 'waiting').exists()).toBe(false)
  })

  it('draws what binds to its failing when the request fails, and when its URL isn’t one, asking nothing', async () => {
    const kit = createKit({ fetch: vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })) })
    const failing = mount(Widget, { props: { kit, definition: scores, data: match } })
    const bound = { ...scores, fetch: { scores: { bind: { url: 'entry.endpoint' } } } }
    const notUrl = mount(Widget, { props: { kit, definition: bound, data: { entry: { endpoint: 'javascript:alert(1)' } } } })
    await flushPromises()
    expect([text(failing, 'oops').exists(), text(notUrl, 'oops').exists()]).toEqual([true, true])
    expect(kit.fetch).toHaveBeenCalledTimes(1)
  })

  it('fetches again every `refreshSeconds` seconds while it’s drawn, and stops once it isn’t', async () => {
    vi.useFakeTimers()
    let goals = 0
    const kit = answering(() => ({ home: { name: `Leeds ${goals++}` } }))
    const live = { ...scores, fetch: { scores: { ...scores.fetch!.scores, refreshSeconds: 30 } } }
    const wrapper = mount(Widget, { props: { kit, definition: live, data: match } })
    await flushPromises()
    expect(text(wrapper, 'home').text()).toBe('Leeds 0')
    await vi.advanceTimersByTimeAsync(30_000)
    expect(text(wrapper, 'home').text()).toBe('Leeds 1')
    wrapper.unmount()
    await vi.advanceTimersByTimeAsync(90_000)
    expect(kit.fetch).toHaveBeenCalledTimes(2)
  })

  it('asks once for widgets wanting the same URL at the same moment, through the kit’s own fetch', async () => {
    const kit = answering(() => ({ home: { name: 'Leeds' } }))
    mount(Widget, { props: { kit, definition: scores, data: match } })
    mount(Widget, { props: { kit, definition: scores, data: match } })
    await flushPromises()
    expect(kit.fetch).toHaveBeenCalledTimes(1)
  })
})

describe('a kit’s readers', () => {
  const feed: Definition = {
    version: 2,
    id: 'feed',
    fetch: { feed: { bind: { url: 'entry.endpoint' }, reader: 'feed' } },
    root: { id: 'list', type: 'Repeat', bind: { items: 'fetch.feed.data' }, children: [{ id: 'title', type: 'Text', bind: { text: 'item.title' } }] },
  }
  const reader = {
    label: 'A feed',
    origins: ['https://feeds.example.com'],
    headers: vi.fn(({ context }: { context: unknown }) => ({ authorization: `Bearer ${(context as { token: string }).token}` })),
    read: vi.fn((answer: unknown) => (answer as { stories: { headline: string }[] }).stories.map((story) => ({ title: story.headline }))),
  }
  const reading = () => answering(() => ({ stories: [{ headline: 'Won' }, { headline: 'Lost' }] }), { readers: { feed: reader } })

  it('ask with the reader’s headers and draw its answer in the app’s own shape', async () => {
    const kit = reading()
    const wrapper = mount(Widget, { props: { kit, definition: feed, data: match, context: { token: 'reader-1' } } })
    await flushPromises()
    expect(kit.fetch).toHaveBeenCalledWith('https://feeds.example.com/live', { headers: { authorization: 'Bearer reader-1' } })
    expect(wrapper.findAll('[data-node-id="title"]').map((title) => title.text())).toEqual(['Won', 'Lost'])
    expect(hasErrors(validateDefinition(kit, feed))).toBe(false)
  })

  it('never share one login’s answer with another’s', async () => {
    const kit = reading()
    mount(Widget, { props: { kit, definition: feed, data: match, context: { token: 'reader-2' } } })
    mount(Widget, { props: { kit, definition: feed, data: match, context: { token: 'reader-3' } } })
    await flushPromises()
    expect(kit.fetch).toHaveBeenCalledTimes(2)
  })

  it('read only from their origins, so an address from an item never gets a reader’s headers', async () => {
    const kit = reading()
    reader.headers.mockClear()
    const elsewhere = { entry: { endpoint: 'https://elsewhere.example.com/live' } }
    const wrapper = mount(Widget, { props: { kit, definition: feed, data: elsewhere, context: { token: 'reader-4' } } })
    await flushPromises()
    expect(kit.fetch).not.toHaveBeenCalled()
    expect(reader.headers).not.toHaveBeenCalled()
    expect(wrapper.findAll('[data-node-id="title"]')).toEqual([])
  })

  it('are refused, as a fetch is, when a programmer gets one wrong', () => {
    expect(() => createKit({ readers: { 'my-feed': { read: () => [] } } })).toThrow('[curlytail] reader "my-feed" needs a name of letters and digits')
    expect(() => createKit({ readers: { feed: { read: 'stories' } } as never })).toThrow('[curlytail] reader "feed"\'s read is a function')
    expect(() => createKit({ readers: { feed: {} } })).toThrow('[curlytail] reader "feed" needs headers, read, or both')
    expect(() => createKit({ readers: { feed: { headers: () => ({}) } } })).toThrow('[curlytail] reader "feed" sends headers, so needs the origins')
    expect(() => createKit({ readers: { feed: { origins: ['https://feeds.example.com/live'], read: () => [] } } })).toThrow(
      '[curlytail] reader "feed"\'s origins are each an origin alone',
    )
    expect(() => createKit({ fetch: 'fetch' as never })).toThrow('[curlytail] fetch is a function')
  })
})
