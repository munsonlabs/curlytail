// @vitest-environment node
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vite-plus/test'
import { type Storage, inFolder } from '../src/index'
import { fileStorage } from '../src/node/index'
import { within } from '../src/storage/folder'
import { memoryStorage } from './memoryStorage'

const folders: string[] = []
afterAll(() => folders.forEach((folder) => rmSync(folder, { recursive: true, force: true })))

function aFolder() {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-storage-'))
  folders.push(folder)
  return folder
}

// Bytes that aren't UTF-8, as a font's or a picture's are.
const bytes = new Uint8Array([0, 255, 254, 128, 1, 2, 3])

describe.each([
  ['memory, as the tests keep it', () => memoryStorage()],
  ['files in a folder', () => fileStorage(aFolder())],
  ['a folder of other storage', () => within(fileStorage(aFolder()), 'kept')],
  ['a studio’s folder of shared storage', () => inFolder(memoryStorage(), 'feat-x')],
] as [string, () => Storage][])('storage in %s', (_, make) => {
  it('reads back the text written, and the bytes, as they were', async () => {
    const storage = make()
    await storage.write('libraries/news/drafts.json', '[]')
    await storage.writeBytes('published/news/fonts/inter.woff2', bytes, 'font/woff2')
    expect(await storage.read('libraries/news/drafts.json')).toBe('[]')
    expect(await storage.readBytes('published/news/fonts/inter.woff2')).toEqual(bytes)
  })

  it('reads a key with nothing there as nothing, a folder’s too', async () => {
    const storage = make()
    await storage.write('libraries/news/drafts.json', '[]')
    expect(await storage.read('libraries/news/theme.json')).toBeUndefined()
    expect(await storage.readBytes('published/none.woff2')).toBeUndefined()
    expect(await storage.read('libraries/news')).toBeUndefined()
  })

  it('writes over what was there', async () => {
    const storage = make()
    await storage.write('settings.json', '{}')
    await storage.write('settings.json', '{"a":1}')
    expect(await storage.read('settings.json')).toBe('{"a":1}')
  })

  it('lists every key under a folder, however deep, in order, and none beside it', async () => {
    const storage = make()
    for (const key of ['libraries/news/theme.json', 'libraries/news/drafts.json', 'libraries/news/history/1.json', 'libraries/newsroom/drafts.json'])
      await storage.write(key, '{}')
    expect(await storage.list('libraries/news')).toEqual(['libraries/news/drafts.json', 'libraries/news/history/1.json', 'libraries/news/theme.json'])
    expect(await storage.list('libraries/sport')).toEqual([])
    expect(await storage.list('')).toHaveLength(4)
  })

  it('removes a key, and a folder with everything under it, and nothing beside it', async () => {
    const storage = make()
    for (const key of ['libraries/news/drafts.json', 'libraries/news/history/1.json', 'libraries/newsroom/drafts.json', 'settings.json'])
      await storage.write(key, '{}')
    await storage.remove('settings.json')
    await storage.remove('libraries/news')
    await storage.remove('libraries/gone')
    expect(await storage.list('')).toEqual(['libraries/newsroom/drafts.json'])
  })
})

describe('storage in a folder', () => {
  it('reads, writes, lists and removes under its folder, its keys as seen from inside', async () => {
    const shared = memoryStorage()
    const releases = within(shared, 'libraries/news/releases')
    await releases.write('index.json', '[]')
    await shared.write('libraries/news/drafts.json', '[]')
    expect([...shared.files.keys()]).toContain('libraries/news/releases/index.json')
    expect(await releases.list('')).toEqual(['index.json'])
    await releases.remove('index.json')
    expect(await shared.list('')).toEqual(['libraries/news/drafts.json'])
  })

  it('cannot read or write outside its folder, by .. or any other way', async () => {
    const folder = aFolder()
    const shared = fileStorage(folder)
    await shared.write('secret.json', '{}')
    const news = within(shared, 'libraries/news')
    for (const key of ['../../secret.json', 'a/../../../secret.json', '/secret.json', '..', 'a//b.json', 'a\\..\\b.json']) {
      await expect(news.read(key)).rejects.toThrow('[curlytail]')
      await expect(news.write(key, '{}')).rejects.toThrow('[curlytail]')
      await expect(news.list(key)).rejects.toThrow('[curlytail]')
      await expect(news.remove(key)).rejects.toThrow('[curlytail]')
    }
    expect(await shared.list('')).toEqual(['secret.json'])
  })

  it('keeps each preview studio to studios/<folder>/, and the live one to the top', async () => {
    const shared = memoryStorage()
    await inFolder(shared, 'feat-x').write('published/index.json', '{}')
    await inFolder(shared, '').write('published/index.json', '{}')
    expect([...shared.files.keys()]).toEqual(['studios/feat-x/published/index.json', 'published/index.json'])
    for (const folder of ['../x', 'Feat', 'a/b']) expect(() => inFolder(shared, folder)).toThrow('[curlytail]')
  })
})

describe('files on disk', () => {
  it('keep a key from climbing out of their folder', async () => {
    const storage = fileStorage(aFolder())
    await expect(storage.read('../outside.json')).rejects.toThrow('[curlytail]')
    await expect(storage.write('a/../../outside.json', '{}')).rejects.toThrow('[curlytail]')
  })
})
