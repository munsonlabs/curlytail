// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { createStore } from '../src/store/index'
import { memoryStorage } from '../src/index'

const DAY = 24 * 60 * 60 * 1000

let clock = Date.parse('2026-11-16T09:00:00Z')
const later = (ms: number) => vi.setSystemTime((clock += ms))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(clock)
})
afterEach(() => vi.useRealTimers())

async function withNews() {
  const storage = memoryStorage()
  const store = createStore(storage)
  await store.create({ id: 'news', name: 'News' })
  await store.saveDrafts('news', [{ id: 'card' }])
  await storage.write('published/news/index.json', '{"widgets":[]}')
  await storage.writeBytes('published/news/images/logo.k3x9a2b.png', new Uint8Array([0x89, 0x50, 0x4e, 0x47]))
  return { storage, store }
}

const keysUnder = (storage: ReturnType<typeof memoryStorage>, prefix: string) => [...storage.files.keys()].filter((key) => key.startsWith(prefix))

describe('the trash', () => {
  it('keeps a deleted library, its drafts and what it published, gone from the list and no longer served', async () => {
    const { storage, store } = await withNews()
    await store.remove('news')
    expect(await store.libraries()).toEqual([])
    expect(keysUnder(storage, 'libraries/news/')).toEqual([])
    expect(keysUnder(storage, 'published/news/')).toEqual([])
    expect(await store.trashed()).toEqual([
      expect.objectContaining({ id: 'news', name: 'News', deletedAt: '2026-11-16T09:00:00.000Z', keptUntil: '2026-12-16T09:00:00.000Z' }),
    ])
  })

  it('brings one back as it was, its drafts and what it published, bytes and all', async () => {
    const { storage, store } = await withNews()
    await store.remove('news')
    expect(await store.restore('news')).toEqual({ id: 'news', name: 'News', createdAt: '2026-11-16T09:00:00.000Z' })
    expect((await store.libraries()).map(({ id }) => id)).toEqual(['news'])
    expect(await store.drafts('news')).toEqual([{ id: 'card' }])
    expect(await storage.read('published/news/index.json')).toBe('{"widgets":[]}')
    expect(await storage.readBytes('published/news/images/logo.k3x9a2b.png')).toEqual(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))
    expect(await store.trashed()).toEqual([])
    expect(keysUnder(storage, 'trash/')).toEqual([])
  })

  it('won’t make a library with the id of one in it, until that one is gone for good', async () => {
    const { store } = await withNews()
    await store.remove('news')
    await expect(store.create({ id: 'news' })).rejects.toMatchObject({
      status: 409,
      message: '"news" is in the trash: bring it back, or pick another id.',
    })
    later(30 * DAY)
    expect(await store.create({ id: 'news' })).toMatchObject({ id: 'news' })
  })

  it('reads only the one id’s file of the trash as a library is made, never listing all it holds', async () => {
    const { storage, store } = await withNews()
    await store.remove('news')
    const listed = vi.spyOn(storage, 'list')
    await store.create({ id: 'sport' })
    expect(listed.mock.calls.filter(([prefix]) => prefix.startsWith('trash'))).toEqual([])
  })

  it('won’t bring one back over the library still there when a move was cut short', async () => {
    const { storage, store } = await withNews()
    const listed = await storage.read('libraries.json')
    await store.remove('news')
    await storage.write('libraries.json', listed!)
    await expect(store.restore('news')).rejects.toMatchObject({ status: 409, message: expect.stringContaining('delete it first') })
  })

  it('says so for a library that isn’t in it, or an id that isn’t one', async () => {
    const { store } = await withNews()
    for (const id of ['sport', '..', 'news.player']) await expect(store.restore(id)).rejects.toMatchObject({ status: 404 })
    await expect(store.remove('sport')).rejects.toMatchObject({ status: 404 })
  })

  it('lists the newest gone first', async () => {
    const { store } = await withNews()
    await store.create({ id: 'sport' })
    await store.remove('news')
    later(DAY)
    await store.remove('sport')
    expect((await store.trashed()).map(({ id }) => id)).toEqual(['sport', 'news'])
  })

  it('lets one kept longer than 30 days go for good the next time it’s read, with nothing on a timer', async () => {
    const { storage, store } = await withNews()
    await store.remove('news')
    later(30 * DAY - 1)
    expect(await store.trashed()).toHaveLength(1)
    later(1)
    expect(await store.trashed()).toEqual([])
    expect(keysUnder(storage, 'trash/')).toEqual([])
  })
})
