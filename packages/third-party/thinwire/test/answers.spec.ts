import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vite-plus/test'
import { gzipped, withETag } from '../src/index'

const url = 'https://example.com/feed.json'
const asked = (headers: Record<string, string> = {}, method = 'GET') => new Request(url, { method, headers })
const answer = (body: string, headers: Record<string, string> = { 'content-type': 'application/json' }, status = 200) =>
  new Response(body, { status, headers })
const words = JSON.stringify({ words: 'a few words, said over and over. '.repeat(100) })

describe('an answer tagged', () => {
  it('carries a weak ETag of its bytes, the same for the same bytes and another for others', async () => {
    const first = await withETag(asked(), answer(words, { 'content-type': 'application/json', 'cache-control': 'no-cache' }))
    const again = await withETag(asked(), answer(words))
    const other = await withETag(asked(), answer('{}'))
    expect(first.headers.get('etag')).toMatch(/^W\/"[\w+/]+"$/)
    expect(again.headers.get('etag')).toBe(first.headers.get('etag'))
    expect(other.headers.get('etag')).not.toBe(first.headers.get('etag'))
    expect(await first.text()).toBe(words)
    expect(first.headers.get('cache-control')).toBe('no-cache')
  })

  it('is a 304 with no body for a request naming its tag, weakly or strongly, or *', async () => {
    const tag = (await withETag(asked(), answer(words))).headers.get('etag')!
    for (const ifNoneMatch of [tag, tag.slice(2), `"other", ${tag}`, '*']) {
      const unchanged = await withETag(asked({ 'if-none-match': ifNoneMatch }), answer(words))
      expect(unchanged.status).toBe(304)
      expect(unchanged.headers.get('etag')).toBe(tag)
      expect(await unchanged.text()).toBe('')
    }
    expect((await withETag(asked({ 'if-none-match': '"other"' }), answer(words))).status).toBe(200)
  })

  it('keeps a tag the answer has, and tags only a 200 to a GET or a HEAD', async () => {
    const own = await withETag(asked({ 'if-none-match': '"v2"' }), answer(words, { etag: '"v2"' }))
    expect(own.status).toBe(304)
    expect((await withETag(asked({}, 'POST'), answer(words))).headers.has('etag')).toBe(false)
    expect((await withETag(asked(), answer('{"error":"Not here."}', {}, 404))).headers.has('etag')).toBe(false)
  })
})

describe('an answer gzipped', () => {
  const unzipped = async (response: Response) => gunzipSync(Buffer.from(await response.arrayBuffer())).toString('utf8')

  it('is compressed for a request that takes gzip, saying so and that it varies by it', async () => {
    const zipped = await gzipped(
      asked({ 'accept-encoding': 'br, gzip;q=0.8' }),
      answer(words, { 'content-type': 'application/json', 'content-length': String(words.length) }),
    )
    expect(zipped.headers.get('content-encoding')).toBe('gzip')
    expect(zipped.headers.get('vary')).toBe('accept-encoding')
    expect(zipped.headers.has('content-length')).toBe(false)
    expect(await unzipped(zipped)).toBe(words)
  })

  it('is as it was for a request that doesn’t take gzip, still saying it varies by it', async () => {
    for (const acceptEncoding of ['', 'br', 'gzip;q=0', 'identity']) {
      const plain = await gzipped(asked({ 'accept-encoding': acceptEncoding }), answer(words))
      expect(plain.headers.has('content-encoding')).toBe(false)
      expect(plain.headers.get('vary')).toBe('accept-encoding')
      expect(await plain.text()).toBe(words)
    }
  })

  it('leaves a small answer, a picture and one already encoded as they are', async () => {
    const takesGzip = asked({ 'accept-encoding': 'gzip' })
    expect((await gzipped(takesGzip, answer('{}'))).headers.has('content-encoding')).toBe(false)
    expect((await gzipped(takesGzip, answer(words, { 'content-type': 'image/png' }))).headers.has('vary')).toBe(false)
    expect(
      (await gzipped(takesGzip, answer(words, { 'content-type': 'application/json', 'content-encoding': 'br' }))).headers.get('content-encoding'),
    ).toBe('br')
    expect(
      (await gzipped(takesGzip, answer(words, { 'content-type': 'text/css' }), { minBytes: 10 * words.length })).headers.has('content-encoding'),
    ).toBe(false)
  })
})
