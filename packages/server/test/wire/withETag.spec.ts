// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { withETag } from '../../src/wire'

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
