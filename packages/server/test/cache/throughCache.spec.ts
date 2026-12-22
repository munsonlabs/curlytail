// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { type ResponseCache, throughCache } from '../../src/cache'

// The Cache API in memory: a copy per address.
function memoryCache() {
  const kept = new Map<string, Response>()
  const cache: ResponseCache = {
    match: async (request) => kept.get(request.url)?.clone(),
    put: async (request, response) => void kept.set(request.url, response.clone()),
  }
  return { kept, cache }
}

// An origin answering each address with what it's given, or failing as it's told.
function origin() {
  const files = new Map<string, { body: string; cacheControl: string }>()
  let failing: 'throws' | 500 | undefined
  let asked = 0
  const answer = (url: string) => async () => {
    asked++
    if (failing === 'throws') throw new Error('The store is down')
    if (failing === 500) return new Response('{"error":"down"}', { status: 500 })
    const file = files.get(new URL(url).pathname)
    return file ? new Response(file.body, { headers: { 'Cache-Control': file.cacheControl } }) : new Response('{}', { status: 404 })
  }
  return { files, answer, fail: (how?: typeof failing) => (failing = how), asked: () => asked }
}

const get = (path: string) => new Request(`https://example.com${path}`)

describe('an answer through the cache', () => {
  it('serves one that never changes from the cache, asking the origin once', async () => {
    const { cache } = memoryCache()
    const site = origin()
    site.files.set('/card.k3x9.json', { body: 'card', cacheControl: 'public, max-age=31536000, immutable' })
    expect(await (await throughCache(get('/card.k3x9.json'), site.answer('https://example.com/card.k3x9.json'), cache))!.text()).toBe('card')
    site.fail('throws')
    const again = (await throughCache(get('/card.k3x9.json'), site.answer('https://example.com/card.k3x9.json'), cache))!
    expect(await again.text()).toBe('card')
    expect(again.headers.get('X-Served-From')).toBeNull()
    expect(site.asked()).toBe(1)
  })

  it('asks for one that can change every time while the origin answers, its newest answer kept', async () => {
    const { cache } = memoryCache()
    const site = origin()
    const url = 'https://example.com/index.json'
    site.files.set('/index.json', { body: 'one', cacheControl: 'no-cache' })
    expect(await (await throughCache(get('/index.json'), site.answer(url), cache))!.text()).toBe('one')
    site.files.set('/index.json', { body: 'two', cacheControl: 'no-cache' })
    const fresh = (await throughCache(get('/index.json'), site.answer(url), cache))!
    expect([await fresh.text(), fresh.headers.get('Cache-Control')]).toEqual(['two', 'no-cache'])
    expect(site.asked()).toBe(2)
  })

  it('serves the last good answer when the origin throws or answers 5xx, never cached by a browser and saying so', async () => {
    const { cache } = memoryCache()
    const site = origin()
    const url = 'https://example.com/index.json'
    site.files.set('/index.json', { body: 'good', cacheControl: 'no-cache' })
    await throughCache(get('/index.json'), site.answer(url), cache)
    for (const how of ['throws', 500] as const) {
      site.fail(how)
      const kept = (await throughCache(get('/index.json'), site.answer(url), cache))!
      expect([kept.status, await kept.text(), kept.headers.get('Cache-Control')]).toEqual([200, 'good', 'no-cache'])
      expect(kept.headers.get('X-Served-From')).toMatch(/^kept/)
    }
  })

  it('never keeps a 404, nor one that says not to, and fails as the origin did with nothing kept', async () => {
    const { kept, cache } = memoryCache()
    const site = origin()
    expect((await throughCache(get('/gone.json'), site.answer('https://example.com/gone.json'), cache))!.status).toBe(404)
    site.files.set('/secret.json', { body: 'x', cacheControl: 'no-store' })
    await throughCache(get('/secret.json'), site.answer('https://example.com/secret.json'), cache)
    expect(kept.size).toBe(0)
    site.fail(500)
    expect((await throughCache(get('/gone.json'), site.answer('https://example.com/gone.json'), cache))!.status).toBe(500)
    site.fail('throws')
    await expect(throughCache(get('/gone.json'), site.answer('https://example.com/gone.json'), cache)).rejects.toThrow('The store is down')
  })

  it('lets a Worker finish keeping a copy after it answers, and passes on what isn’t a GET', async () => {
    const { kept, cache } = memoryCache()
    const site = origin()
    site.files.set('/index.json', { body: 'one', cacheControl: 'no-cache' })
    const waited: Promise<unknown>[] = []
    await throughCache(get('/index.json'), site.answer('https://example.com/index.json'), cache, { waitUntil: (keeping) => waited.push(keeping) })
    await Promise.all(waited)
    expect(waited).toHaveLength(1)
    expect(kept.get('https://example.com/index.json')?.headers.get('Cache-Control')).toBe('public, max-age=604800')
    const put = new Request('https://example.com/index.json', { method: 'PUT' })
    await throughCache(put, site.answer('https://example.com/index.json'), cache)
    expect(site.asked()).toBe(2)
  })
})
