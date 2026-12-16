// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { createStore } from '../src/store/index'
import { memoryStorage } from './memoryStorage'

const HOUR = 60 * 60 * 1000

let clock = Date.parse('2026-11-16T09:00:00Z')
const later = (ms = HOUR) => vi.setSystemTime((clock += ms))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(clock)
})
afterEach(() => vi.useRealTimers())

async function aLibrary() {
  const storage = memoryStorage()
  const store = createStore(storage)
  await store.create({ id: 'news' })
  return { storage, store }
}

describe('saving drafts', () => {
  it('takes a save made from the revision the server has, and answers the next', async () => {
    const { store } = await aLibrary()
    expect(await store.revisions('news')).toEqual({ drafts: 0, theme: 0, layouts: 0 })
    expect(await store.saveDrafts('news', [{ id: 'card' }], 0)).toBe(1)
    expect(await store.saveDrafts('news', [{ id: 'card' }, { id: 'quote' }], 1)).toBe(2)
    expect(await store.drafts('news')).toEqual([{ id: 'card' }, { id: 'quote' }])
  })

  it('refuses a save made from an older revision with a 409 in a sentence, keeping what was saved', async () => {
    const { store } = await aLibrary()
    await store.saveDrafts('news', [{ id: 'mine' }], 0)
    await expect(store.saveDrafts('news', [{ id: 'theirs' }], 0)).rejects.toMatchObject({
      status: 409,
      message: "Someone changed this library's widgets since you opened it: reload to see their changes. Yours weren't saved.",
    })
    expect(await store.drafts('news')).toEqual([{ id: 'mine' }])
  })

  it('keeps a revision for each kind, and saves one sent without a revision whatever the server has', async () => {
    const { store } = await aLibrary()
    await store.saveTheme('news', { '--w-accent': 'teal' }, 0)
    expect(await store.saveLayouts('news', [], 0)).toBe(1)
    expect(await store.saveDrafts('news', [{ id: 'card' }])).toBe(1)
    expect(await store.revisions('news')).toEqual({ drafts: 1, theme: 1, layouts: 1 })
  })

  it('takes two saves sent at once from the same revision one at a time, refusing the second', async () => {
    const { store } = await aLibrary()
    const [first, second] = await Promise.allSettled([store.saveDrafts('news', [{ id: 'a' }], 0), store.saveDrafts('news', [{ id: 'b' }], 0)])
    expect(first).toMatchObject({ status: 'fulfilled', value: 1 })
    expect(second).toMatchObject({ status: 'rejected', reason: { status: 409 } })
  })
})

describe('a library’s history', () => {
  it('adds an entry for each save, newest first, a burst within minutes updating the newest', async () => {
    const { store } = await aLibrary()
    await store.saveDrafts('news', [{ id: 'one' }])
    later()
    await store.saveTheme('news', { '--w-accent': 'teal' })
    later(60_000)
    await store.saveDrafts('news', [{ id: 'two' }])
    const history = await store.history('news')
    expect(history.map(({ at }) => at)).toEqual(['2026-11-16T10:00:00.000Z', '2026-11-16T09:00:00.000Z'])
    expect(history[0].updatedAt).toBe('2026-11-16T10:01:00.000Z')
    expect(await store.historyEntry('news', history[0].id)).toEqual({ drafts: [{ id: 'two' }], theme: { '--w-accent': 'teal' }, layouts: null })
  })

  it('puts drafts, look and layouts back as a snapshot had them, as an entry of its own that can itself be undone', async () => {
    const { store } = await aLibrary()
    await store.saveDrafts('news', [{ id: 'one' }])
    await store.saveLayouts('news', [{ id: 'home' }])
    later()
    await store.saveDrafts('news', [{ id: 'two' }])
    await store.saveTheme('news', { '--w-accent': 'teal' })
    const [newest, earlier] = await store.history('news')

    const restored = await store.restoreHistory('news', earlier.id)
    expect(restored).toEqual({ drafts: [{ id: 'one' }], theme: {}, layouts: [{ id: 'home' }], revisions: { drafts: 3, theme: 2, layouts: 2 } })
    const history = await store.history('news')
    expect(history[0]).toMatchObject({ restoredFrom: earlier.at })
    await expect(store.saveDrafts('news', [{ id: 'stale' }], 2)).rejects.toMatchObject({ status: 409 })

    await store.restoreHistory('news', newest.id)
    expect(await store.drafts('news')).toEqual([{ id: 'two' }])
    expect(await store.theme('news')).toEqual({ '--w-accent': 'teal' })
  })

  it('answers 404 for a snapshot it doesn’t have', async () => {
    const { store } = await aLibrary()
    await expect(store.restoreHistory('news', '1')).rejects.toMatchObject({ status: 404 })
    await expect(store.restoreHistory('news', '../drafts')).rejects.toMatchObject({ status: 404 })
  })

  it('keeps the newest 50 snapshots, the oldest going with its file', async () => {
    const { storage, store } = await aLibrary()
    for (let save = 0; save < 51; save++) {
      await store.saveDrafts('news', [{ id: `save-${save}` }])
      later()
    }
    const history = await store.history('news')
    expect(history).toHaveLength(50)
    expect(await store.historyEntry('news', history.at(-1)!.id)).toEqual({ drafts: [{ id: 'save-1' }], theme: {}, layouts: null })
    expect((await storage.list('libraries/news/history')).length).toBe(51)
  })
})
