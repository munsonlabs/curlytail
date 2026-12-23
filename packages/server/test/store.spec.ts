// @vitest-environment node
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vite-plus/test'
import { r2Storage } from '../src/cloudflare/index'
import { fileStorage } from '../src/node/index'
import { CHANGE_LOCK } from '../src/store/changeQueue'
import { createStore } from '../src/store/index'
import { fakeR2Bucket } from './fakeR2Bucket'
import { memoryStorage } from '../src/index'

const folders: string[] = []
afterAll(() => folders.forEach((folder) => rmSync(folder, { recursive: true, force: true })))

function onDisk() {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-store-'))
  folders.push(folder)
  return fileStorage(folder)
}

describe('the store’s changes', () => {
  it('keep every library created at once in libraries.json, each change taking its turn', async () => {
    const storage = onDisk()
    const store = createStore(storage)
    await Promise.all(['news', 'sport', 'weather'].map((id) => store.create({ id })))
    expect(JSON.parse((await storage.read('libraries.json'))!).map(({ id }: { id: string }) => id)).toEqual(['news', 'sport', 'weather'])
  })

  it('take turns across Workers sharing a bucket: two stores over it creating libraries at once both land', async () => {
    const bucket = fakeR2Bucket()
    const [one, another] = [createStore(r2Storage(bucket)), createStore(r2Storage(bucket))]
    await Promise.all([one.create({ id: 'news' }), another.create({ id: 'sport' }), one.create({ id: 'weather' })])
    expect((await one.libraries()).map(({ id }) => id).sort()).toEqual(['news', 'sport', 'weather'])
  })

  it('take turns across processes sharing a folder: two stores over it creating libraries at once both land', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'curlytail-store-'))
    folders.push(folder)
    const [one, another] = [createStore(fileStorage(folder)), createStore(fileStorage(folder))]
    await Promise.all([one.create({ id: 'news' }), another.create({ id: 'sport' }), one.create({ id: 'weather' })])
    expect((await one.libraries()).map(({ id }) => id).sort()).toEqual(['news', 'sport', 'weather'])
  })

  it('let go of the lease even when a change throws', async () => {
    const bucket = fakeR2Bucket()
    const store = createStore(r2Storage(bucket))
    await expect(store.create({ id: 'Bad Id' })).rejects.toMatchObject({ status: 400 })
    expect(JSON.parse(new TextDecoder().decode(bucket.objects.get(CHANGE_LOCK)!.body))).toEqual({ until: 0 })
    await expect(store.create({ id: 'news' })).resolves.toMatchObject({ id: 'news' })
  })

  it('answer a change that was saved even when letting go of the lease fails, as it lapses anyway', async () => {
    const bucket = fakeR2Bucket()
    const put = bucket.put
    bucket.put = async (key, value, options) => {
      if (key === CHANGE_LOCK && value === JSON.stringify({ until: 0 }) && options?.onlyIf?.etagMatches) throw new Error('The network failed.')
      return put(key, value, options)
    }
    const store = createStore(r2Storage(bucket))
    await expect(store.create({ id: 'news' })).resolves.toMatchObject({ id: 'news' })
  })

  it('carry on after one fails', async () => {
    const store = createStore(memoryStorage())
    const [failed, made] = await Promise.allSettled([store.create({ id: 'Bad Id' }), store.create({ id: 'news', name: ' News ' })])
    expect(failed).toMatchObject({ status: 'rejected', reason: { status: 400 } })
    expect(made).toMatchObject({ status: 'fulfilled', value: { id: 'news', name: 'News' } })
  })
})

describe('a library', () => {
  it('has an id that’s a folder’s name, never one the server keeps, and never one taken', async () => {
    const store = createStore(memoryStorage())
    await store.create({ id: 'news' })
    await expect(store.create({ id: '../news' })).rejects.toMatchObject({ status: 400, message: expect.stringContaining('lowercase') })
    await expect(store.create({ id: 'samples' })).rejects.toMatchObject({
      status: 400,
      message: expect.stringContaining('a folder the server keeps'),
    })
    await expect(store.create({ id: 'news' })).rejects.toMatchObject({ status: 409, message: 'There\'s already a library "news".' })
  })

  it('is made with who it’s shared with in the same change, so it’s never there unshared', async () => {
    const storage = memoryStorage()
    const store = createStore(storage)
    const written: string[] = []
    const write = storage.write
    storage.write = async (key, text) => (written.push(key), write(key, text))
    const shares = { shares: [{ who: 'ada@example.com', role: 'publisher' as const }] }
    await Promise.all([store.create({ id: 'news' }, shares), store.saveSharing('sport', shares)])
    expect(written.filter((key) => !key.startsWith('.'))).toEqual(['libraries.json', 'libraries/news/access.json', 'libraries/sport/access.json'])
    expect(await store.sharing('news')).toEqual(shares)
  })

  it('keeps what it’s edited with, each as it was saved, and what it has never saved as where it starts', async () => {
    const store = createStore(memoryStorage())
    await store.create({ id: 'news' })
    expect([await store.drafts('news'), await store.layouts('news'), await store.theme('news'), await store.samples('news')]).toEqual([
      [],
      undefined,
      {},
      {},
    ])
    await store.saveDrafts('news', [{ id: 'card' }])
    await store.saveTheme('news', { '--w-accent': 'teal' })
    expect(await store.drafts('news')).toEqual([{ id: 'card' }])
    expect(await store.theme('news')).toEqual({ '--w-accent': 'teal' })
  })

  it('throws a sentence for a file that’s broken, and saves nothing over it', async () => {
    const storage = memoryStorage()
    const store = createStore(storage)
    await storage.write('libraries/news/drafts.json', '[{ "id": "card"')
    await storage.write('libraries.json', 'not json')
    await expect(store.drafts('news')).rejects.toThrow("[curlytail] libraries/news/drafts.json isn't JSON")
    await expect(store.create({ id: 'sport' })).rejects.toThrow("[curlytail] libraries.json isn't JSON")
    expect(storage.files.get('libraries.json')).toBe('not json')
  })

  it('goes to the trash with its folder and everything kept in it, its webviews’ too, and nothing of another’s', async () => {
    const storage = memoryStorage()
    const store = createStore(storage)
    for (const id of ['news', 'newsroom']) await store.create({ id })
    await store.saveDrafts('news', [{ id: 'card' }])
    await store.saveDrafts('news.player', [{ id: 'overlay' }])
    await storage.write('libraries/news/releases/index.json', '[]')
    await store.saveDrafts('newsroom', [{ id: 'other' }])
    await store.remove('news')
    expect(await storage.list('libraries/news')).toEqual([])
    expect(await storage.list('trash/news/libraries/news')).toContain('trash/news/libraries/news/parts/player/drafts.json')
    expect(await storage.list('libraries/newsroom')).toContain('libraries/newsroom/drafts.json')
    expect((await store.libraries()).map(({ id }) => id)).toEqual(['newsroom'])
    await expect(store.remove('news')).rejects.toMatchObject({ status: 404 })
  })
})

describe('a library’s webviews', () => {
  it('are there whenever their library is, keeping drafts of their own under it, and never libraries themselves', async () => {
    const store = createStore(memoryStorage())
    expect(await store.has('news.player')).toBe(false)
    await store.create({ id: 'news' })
    expect(await store.has('news.player')).toBe(true)
    expect(await store.has('news.preview')).toBe(false)
    await store.saveDrafts('news.player', [{ id: 'overlay' }])
    expect(await store.drafts('news.player')).toEqual([{ id: 'overlay' }])
    expect(await store.drafts('news')).toEqual([])
    expect(await store.parts('news')).toEqual(['player'])
    expect((await store.libraries()).map(({ id }) => id)).toEqual(['news'])
  })
})

describe('a library’s preview files', () => {
  it('are kept as the app sends them, replaced whole, and only under a name of their own', async () => {
    const store = createStore(memoryStorage())
    await store.create({ id: 'news' })
    await store.savePreview('news', { 'feed.json': { stories: [] }, 'sections.json': { sections: [] } })
    await store.savePreview('news', { 'feed.json': { stories: [{ id: 'a' }] } })
    expect(JSON.parse((await store.previewFile('news', 'feed.json'))!)).toEqual({ stories: [{ id: 'a' }] })
    expect(await store.previewFile('news', 'sections.json')).toBeUndefined()
    expect(await store.previewFile('news', '../libraries.json')).toBeUndefined()
  })
})
