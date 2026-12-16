// @vitest-environment node
import { describe, expect, it, vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { fetchAnswer } from '../../src/render/fetchAnswer'

describe('fetchAnswer, in Node', () => {
  it('answers the JSON at a URL through the kit’s fetch, read by its reader', async () => {
    const fetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ count: 2 }) }))
    const kit = createKit({ fetch, readers: { counted: { read: (answer) => (answer as { count: number }).count * 10 } } })
    expect(typeof window).toBe('undefined')
    expect(await fetchAnswer(kit, 'https://api.example.com/node', { reader: 'counted' })).toBe(20)
  })

  it('reads a data URL with Node’s own fetch, and refuses a reader the kit hasn’t got', async () => {
    expect(await fetchAnswer(createKit(), 'data:application/json,{"ok":true}')).toEqual({ ok: true })
    await expect(fetchAnswer(createKit(), 'data:application/json,{}', { reader: 'feed' })).rejects.toThrow('The app hasn\'t got the reader "feed"')
  })
})
