// @vitest-environment node
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vite-plus/test'
import { gzipped } from '../../src/wire'

const url = 'https://example.com/feed.json'
const asked = (headers: Record<string, string> = {}, method = 'GET') => new Request(url, { method, headers })
const answer = (body: string, headers: Record<string, string> = { 'content-type': 'application/json' }, status = 200) =>
  new Response(body, { status, headers })
const words = JSON.stringify({ words: 'a few words, said over and over. '.repeat(100) })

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
  })
})
