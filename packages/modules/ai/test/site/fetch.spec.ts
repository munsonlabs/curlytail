// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { publicBytes } from '../../src/site'

vi.mock('node:dns/promises', () => ({
  lookup: vi.fn(async (host: string) => [{ address: host === 'inside.example.com' ? '10.0.0.1' : '93.184.216.34', family: 4 }]),
}))

const redirect = (location: string) => new Response(null, { status: 302, headers: { location } })

function answering(answer: (url: URL) => Response) {
  const fetched = vi.fn(async (url: URL) => answer(url))
  vi.stubGlobal('fetch', fetched)
  return fetched
}

afterEach(() => vi.unstubAllGlobals())

describe('a public file, fetched', () => {
  it('follows a redirect to a relative address, and says where it ended up', async () => {
    const fetched = answering((url) => (url.pathname === '/old.woff2' ? redirect('/fonts/new.woff2') : new Response('font')))
    const { url, bytes } = await publicBytes('https://cdn.example.com/old.woff2', undefined, 100)
    expect([url.href, new TextDecoder().decode(bytes)]).toEqual(['https://cdn.example.com/fonts/new.woff2', 'font'])
    expect(fetched).toHaveBeenCalledTimes(2)
  })

  it('won’t follow a redirect to a name that looks up to a private address', async () => {
    const fetched = answering(() => redirect('https://inside.example.com/secret'))
    await expect(publicBytes('https://cdn.example.com/old.woff2', undefined, 100)).rejects.toThrow("inside.example.com isn't on the public internet")
    expect(fetched).toHaveBeenCalledOnce()
  })

  it('gives up after three redirects', async () => {
    const fetched = answering((url) => redirect(`${url.pathname}x`))
    await expect(publicBytes('https://cdn.example.com/a', undefined, 100)).rejects.toThrow('https://cdn.example.com/a redirects too often')
    expect(fetched).toHaveBeenCalledTimes(4)
  })

  it('says what an address answered when it isn’t the file', async () => {
    answering(() => new Response(null, { status: 404 }))
    await expect(publicBytes('https://cdn.example.com/gone.woff2', undefined, 100)).rejects.toThrow('https://cdn.example.com/gone.woff2 answered 404')
  })
})
