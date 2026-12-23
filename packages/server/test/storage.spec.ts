// @vitest-environment node
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { r2Storage } from '../src/cloudflare/index'
import { LEASE_MS } from '../src/storage/lease'
import { type Storage, inFolder, memoryStorage, s3Storage } from '../src/index'
import { fileStorage } from '../src/node/index'
import { within } from '../src/storage/folder'
import { fakeR2Bucket } from './fakeR2Bucket'
import { fakeS3 } from './fakeS3'

const folders: string[] = []
afterAll(() => folders.forEach((folder) => rmSync(folder, { recursive: true, force: true })))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

function aFolder() {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-storage-'))
  folders.push(folder)
  return folder
}

const S3 = {
  endpoint: 'https://s3.example.com',
  bucket: 'studio',
  accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
  secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
}

function inS3({ pageSize = 1000 } = {}) {
  fakeS3({ pageSize })
  return s3Storage(S3)
}

// Bytes that aren't UTF-8, as a font's or a picture's are.
const bytes = new Uint8Array([0, 255, 254, 128, 1, 2, 3])

describe.each([
  ['memory, as the tests keep it', () => memoryStorage()],
  ['files in a folder', () => fileStorage(aFolder())],
  ['a folder of other storage', () => within(fileStorage(aFolder()), 'kept')],
  ['a studio’s folder of shared storage', () => inFolder(memoryStorage(), 'feat-x')],
  ['an R2 bucket, two keys to a page', () => r2Storage(fakeR2Bucket({ pageSize: 2 }))],
  ['anything that speaks S3, two keys to a page', () => inS3({ pageSize: 2 })],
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

describe('storage in files', () => {
  it('writes a file whole beside where it goes and moves it into place, listing none half written', async () => {
    const folder = aFolder()
    const storage = fileStorage(folder)
    await storage.write('libraries.json', '[]')
    writeFileSync(join(folder, '.libraries.json.crashed.writing'), '[{"id":')

    expect(readdirSync(folder).sort()).toEqual(['.libraries.json.crashed.writing', 'libraries.json'])
    expect(await storage.list('')).toEqual(['libraries.json'])
  })

  it('holds a lock file for one process at a time, saying who holds it, the next taking it once it’s let go', async () => {
    const folder = aFolder()
    const [one, another] = [fileStorage(folder), fileStorage(folder)]
    const letGo = await one.lock!('.change-lock')
    expect(JSON.parse(readFileSync(join(folder, '.change-lock'), 'utf8'))).toMatchObject({ pid: process.pid })
    let taken = false
    const waiting = another.lock!('.change-lock').then((next) => ((taken = true), next))
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(taken).toBe(false)
    await letGo()
    await (
      await waiting
    )()
    expect([taken, existsSync(join(folder, '.change-lock'))]).toEqual([true, false])
  })

  it('takes over a lock file not renewed for a minute, as its process is gone, and never lets go of one taken over since', async () => {
    const folder = aFolder()
    const [gone, next] = [fileStorage(folder), fileStorage(folder)]
    const letGoLate = await gone.lock!('.change-lock')
    const aMinuteAgo = new Date(Date.now() - LEASE_MS - 1000)
    utimesSync(join(folder, '.change-lock'), aMinuteAgo, aMinuteAgo)
    const letGo = await next.lock!('.change-lock')
    await letGoLate()
    expect(existsSync(join(folder, '.change-lock'))).toBe(true)
    await letGo()
    expect(readdirSync(folder)).toEqual([])
  })

  it('gives a stale lock file to only one of two taking it over at once', async () => {
    const folder = aFolder()
    writeFileSync(join(folder, '.change-lock'), '')
    const aMinuteAgo = new Date(Date.now() - LEASE_MS - 1000)
    utimesSync(join(folder, '.change-lock'), aMinuteAgo, aMinuteAgo)
    const taking = [fileStorage(folder), fileStorage(folder)].map((storage) => storage.lock!('.change-lock'))
    const letGoFirst = await Promise.race(taking)
    const settled = await Promise.race([Promise.all(taking), new Promise((resolve) => setTimeout(() => resolve('one waits'), 300))])
    expect(settled).toBe('one waits')
    await letGoFirst()
    const [letGoOne, letGoOther] = await Promise.all(taking)
    await (letGoOne === letGoFirst ? letGoOther : letGoOne)()
    expect(readdirSync(folder)).toEqual([])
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

  it('locks a key under its folder, where the storage can lock', async () => {
    const bucket = fakeR2Bucket()
    const letGo = await inFolder(r2Storage(bucket), 'feat-x').lock!('.change-lock')
    expect([...bucket.objects.keys()]).toEqual(['studios/feat-x/.change-lock'])
    await letGo()
    expect(inFolder(memoryStorage(), 'feat-x').lock).toBeUndefined()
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

const fiveKeys = ['a.json', 'b.json', 'c.json', 'd.json', 'e.json'].map((name) => `libraries/news/${name}`)

describe('storage in an R2 bucket', () => {
  it('lists through every page of the bucket’s answers, and removes every key it listed', async () => {
    const bucket = fakeR2Bucket({ pageSize: 2 })
    const storage = r2Storage(bucket)
    for (const key of fiveKeys) await storage.write(key, '{}')
    expect(await storage.list('libraries/news')).toEqual(fiveKeys)
    await storage.remove('libraries/news')
    expect(bucket.objects.size).toBe(0)
  })

  it('keeps a file as its own type, and text as JSON', async () => {
    const bucket = fakeR2Bucket()
    await r2Storage(bucket).writeBytes('published/news/fonts/inter.woff2', bytes, 'font/woff2')
    await r2Storage(bucket).write('libraries/news/drafts.json', '[]')
    expect(bucket.objects.get('published/news/fonts/inter.woff2')?.type).toBe('font/woff2')
    expect(bucket.objects.get('libraries/news/drafts.json')?.type).toBe('application/json')
  })

  it('holds a lease on a key for one Worker at a time, the next taking it once it’s let go', async () => {
    vi.useFakeTimers()
    const bucket = fakeR2Bucket()
    const [one, another] = [r2Storage(bucket), r2Storage(bucket)]
    const order: string[] = []
    const letGo = await one.lock!('.change-lock')
    const waiting = another.lock!('.change-lock').then((next) => (order.push('another'), next))
    await vi.advanceTimersByTimeAsync(1_000)
    order.push('one')
    await letGo()
    await vi.advanceTimersByTimeAsync(1_000)
    await (
      await waiting
    )()
    expect(order).toEqual(['one', 'another'])
  })

  it('renews a lease while it’s held, so a change longer than a minute keeps it, and one waiting gives up with a 503', async () => {
    vi.useFakeTimers()
    const bucket = fakeR2Bucket()
    const [one, another] = [r2Storage(bucket), r2Storage(bucket)]
    const letGo = await one.lock!('.change-lock')
    const waiting = another.lock!('.change-lock').catch((error: Error & { status?: number }) => error)
    await vi.advanceTimersByTimeAsync(LEASE_MS * 2)
    const refused = await waiting
    expect([(refused as Error).message, (refused as { status?: number }).status]).toEqual([
      'Another change has held the studio for a minute: try again.',
      503,
    ])
    await letGo()
    expect(JSON.parse(new TextDecoder().decode(bucket.objects.get('.change-lock')!.body)).until).toBe(0)
  })

  it('takes over a lease older than a minute, as its Worker is gone, and never lets go of one taken over since', async () => {
    const bucket = fakeR2Bucket()
    const [gone, next] = [r2Storage(bucket), r2Storage(bucket)]
    const letGoLate = await gone.lock!('.change-lock')
    const lease = JSON.parse(new TextDecoder().decode(bucket.objects.get('.change-lock')!.body))
    expect(lease.until - Date.now()).toBeGreaterThan(LEASE_MS - 1000)
    const started = { ...bucket.objects.get('.change-lock')!, body: new TextEncoder().encode(JSON.stringify({ until: Date.now() - 1 })) }
    bucket.objects.set('.change-lock', started)
    const letGo = await next.lock!('.change-lock')
    await letGoLate()
    expect(JSON.parse(new TextDecoder().decode(bucket.objects.get('.change-lock')!.body)).until).toBeGreaterThan(Date.now())
    await letGo()
    expect(JSON.parse(new TextDecoder().decode(bucket.objects.get('.change-lock')!.body)).until).toBe(0)
  })

  it('says in a sentence that no bucket is bound, whatever it’s asked', async () => {
    const storage = r2Storage(undefined)
    await expect(storage.read('settings.json')).rejects.toThrow('No R2 bucket is bound to the Worker')
    await expect(storage.list('')).rejects.toThrow('No R2 bucket is bound to the Worker')
  })
})

describe('storage in anything that speaks S3', () => {
  it('holds a lease on a key for one process at a time, by S3’s conditional writes, the next taking it once it’s let go', async () => {
    vi.useFakeTimers()
    const { objects } = fakeS3()
    const [one, another] = [s3Storage(S3), s3Storage(S3)]
    const letGo = await one.lock!('.change-lock')
    let taken = false
    const waiting = another.lock!('.change-lock').then((next) => ((taken = true), next))
    await vi.advanceTimersByTimeAsync(1000)
    expect(taken).toBe(false)
    await letGo()
    await vi.advanceTimersByTimeAsync(1000)
    await (
      await waiting
    )()
    expect([taken, JSON.parse(new TextDecoder().decode(objects.get('.change-lock')!.body)).until]).toEqual([true, 0])
  })

  it('signs each request as S3 checks it, the same as one recorded', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2013-05-24T00:00:00Z'))
    const { sent } = fakeS3()
    await s3Storage({ ...S3, region: 'us-east-1' }).write('libraries/news/drafts.json', '[]')
    const [put] = sent
    expect(put.method).toBe('PUT')
    expect(put.url).toBe('https://s3.example.com/studio/libraries/news/drafts.json')
    expect(put.headers.get('x-amz-date')).toBe('20130524T000000Z')
    expect(put.headers.get('authorization')).toBe(
      'AWS4-HMAC-SHA256 Credential=AKIAIOSFODNN7EXAMPLE/20130524/us-east-1/s3/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=fc2bafce10ac303cf98ee9aaa884dc34dbff301fc419bff626924ab4b7c2ed56',
    )
  })

  it('lists through every page of S3’s answers, a key with & in it as it was written', async () => {
    const storage = inS3({ pageSize: 2 })
    for (const key of [...fiveKeys, 'libraries/news/q&a.json']) await storage.write(key, '{}')
    expect(await storage.list('libraries/news')).toEqual([...fiveKeys, 'libraries/news/q&a.json'])
  })

  it('keeps a file as its own type, and says in a sentence what S3 refused', async () => {
    const { objects } = fakeS3()
    const storage = s3Storage(S3)
    await storage.writeBytes('published/news/fonts/inter.woff2', bytes, 'font/woff2')
    expect(objects.get('published/news/fonts/inter.woff2')?.type).toBe('font/woff2')
    vi.stubGlobal('fetch', async () => new Response('<Error><Code>AccessDenied</Code></Error>', { status: 403 }))
    await expect(storage.read('settings.json')).rejects.toThrow('S3 answered 403 reading settings.json.')
  })
})
