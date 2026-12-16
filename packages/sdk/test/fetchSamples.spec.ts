import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { fetchSamples, samplesFrom } from '@curlytail/sdk/client'

afterEach(() => vi.unstubAllGlobals())

describe('samples from what an app sends', () => {
  it('are a list, or the first list in an object', () => {
    expect(samplesFrom([{ id: 'a' }])).toEqual({ list: [{ id: 'a' }] })
    expect(samplesFrom({ total: 1, items: [{ id: 'a' }] })).toEqual({ list: [{ id: 'a' }] })
  })

  it('are an { error } for anything else', () => {
    expect(samplesFrom({ total: 1 })).toEqual({ error: 'Send a list of samples, or an object with one, like { "items": [...] }.' })
    expect(samplesFrom('items')).toHaveProperty('error')
    expect(samplesFrom([{ id: 'a' }, 'b'])).toEqual({ error: 'Sample 2 isn’t an object.' })
  })
})

describe('fetching samples from an app’s API', () => {
  it('answers its first list, with its headers sent and what it sent kept', async () => {
    const fetch = vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify({ stories: [{ id: 'a' }] })))
    vi.stubGlobal('fetch', fetch)
    expect(await fetchSamples('https://api.example.com/stories', { headers: { authorization: 'Bearer t' } })).toEqual({
      list: [{ id: 'a' }],
      feed: { stories: [{ id: 'a' }] },
    })
    expect(fetch.mock.calls[0][1]?.headers).toEqual({ accept: 'application/json', authorization: 'Bearer t' })
  })

  it('reads them its own way when it’s told how', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ data: { posts: [{ id: 'a' }] } })))
    const from = (json: unknown) => (json as { data: { posts: Record<string, unknown>[] } }).data.posts
    expect((await fetchSamples('https://api.example.com/posts', { from })).list).toEqual([{ id: 'a' }])
  })

  it('answers an { error } when it fails, never a throw', async () => {
    vi.stubGlobal('fetch', async () => new Response('nope', { status: 503 }))
    expect(await fetchSamples('https://api.example.com/stories')).toEqual({ error: 'https://api.example.com/stories answered 503.' })
    vi.stubGlobal('fetch', async () => new Response('<html>'))
    expect(await fetchSamples('https://api.example.com/stories')).toEqual({ error: 'https://api.example.com/stories didn’t send JSON.' })
    vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('Failed to fetch')))
    expect((await fetchSamples('https://api.example.com/stories')).error).toContain('CORS')
  })
})
