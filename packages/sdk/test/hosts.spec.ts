// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { fetchCheckingRedirects, fetchPublicHost, isPrivateHost, readAtMost } from '@curlytail/sdk/addresses'

afterEach(() => vi.unstubAllGlobals())

const hostOf = (address: string) => new URL(address).hostname

describe('hosts told apart by how they’re written', () => {
  it('knows this machine’s and its network’s, however the address is written', () => {
    const internal = [
      'https://localhost/x',
      'https://studio.localhost/x',
      'https://printer.local/x',
      'https://metadata.google.internal/x',
      'https://router.home.arpa/x',
      'https://127.0.0.1/x',
      'http://2130706433/x',
      'https://0x7f.1/x',
      'https://10.1.2.3/x',
      'https://172.20.0.1/x',
      'https://192.168.1.1/x',
      'https://169.254.169.254/x',
      'https://[::1]/x',
      'https://[fd00::1]/x',
      'https://[fe80::1]/x',
      'https://[::ffff:127.0.0.1]/x',
    ]
    expect(internal.filter((address) => !isPrivateHost(hostOf(address)))).toEqual([])
    const outside = [
      'https://cdn.example.com/x',
      'https://8.8.8.8/x',
      'https://172.32.0.1/x',
      'https://[2606:4700::1]/x',
      'https://localhost.example.com/x',
    ]
    expect(outside.filter((address) => isPrivateHost(hostOf(address)))).toEqual([])
  })

  it('won’t fetch a private host, or follow a redirect to one', async () => {
    const fetched = vi.fn(async () => new Response(null, { status: 302, headers: { location: 'https://169.254.169.254/latest' } }))
    vi.stubGlobal('fetch', fetched)
    await expect(fetchPublicHost('http://127.0.0.1/x.zip')).rejects.toThrow('http://127.0.0.1/x.zip is on a private network')
    await expect(fetchPublicHost('http://2130706433/x.zip')).rejects.toThrow('http://127.0.0.1/x.zip is on a private network')
    expect(fetched).not.toHaveBeenCalled()
    await expect(fetchPublicHost('https://cdn.example.com/x.zip')).rejects.toThrow('https://169.254.169.254/latest is on a private network')
    expect(fetched).toHaveBeenCalledOnce()
  })

  it('lets go of a redirect’s body as it follows it, so its connection isn’t held', async () => {
    const redirect = new Response('Moved', { status: 302, headers: { location: '/new' } })
    vi.stubGlobal('fetch', async (url: URL) => (url.pathname === '/old' ? redirect : new Response('page')))
    await fetchPublicHost('https://example.com/old')
    expect(redirect.bodyUsed).toBe(true)
  })

  it('follows a public redirect, each hop asked of what else refuses it', async () => {
    const fetched = vi.fn(async (url: URL) =>
      url.pathname === '/old.zip' ? new Response(null, { status: 301, headers: { location: '/new.zip' } }) : new Response('zip'),
    )
    vi.stubGlobal('fetch', fetched)
    expect(await (await fetchPublicHost('https://cdn.example.com/old.zip')).text()).toBe('zip')
    expect(fetched.mock.calls.map(([url]) => String(url))).toEqual(['https://cdn.example.com/old.zip', 'https://cdn.example.com/new.zip'])
    const refuse = (url: URL) => (url.pathname === '/new.zip' ? 'not that one' : undefined)
    await expect(fetchPublicHost('https://cdn.example.com/old.zip', { refuse })).rejects.toThrow('not that one')
  })

  it('gives up after three redirects', async () => {
    const fetched = vi.fn(async (url: URL) => new Response(null, { status: 302, headers: { location: `${url.pathname}x` } }))
    vi.stubGlobal('fetch', fetched)
    await expect(fetchPublicHost('https://cdn.example.com/a')).rejects.toThrow('https://cdn.example.com/a redirects too often')
    expect(fetched).toHaveBeenCalledTimes(4)
  })
})

describe('an address fetched, each redirect checked', () => {
  it('asks the check of every hop, and gives the address that answered', async () => {
    const fetched = vi.fn(async (url: URL) =>
      url.pathname === '/old' ? new Response(null, { status: 307, headers: { location: 'new?page=2' } }) : new Response('page'),
    )
    vi.stubGlobal('fetch', fetched)
    const checked: string[] = []
    const { url, response } = await fetchCheckingRedirects('https://cdn.example.com/old', (hop) => void checked.push(hop.href))
    expect([url.href, await response.text()]).toEqual(['https://cdn.example.com/new?page=2', 'page'])
    expect(checked).toEqual(['https://cdn.example.com/old', 'https://cdn.example.com/new?page=2'])
  })

  it('fetches nothing the check throws for', async () => {
    const fetched = vi.fn(async () => new Response(null, { status: 302, headers: { location: 'https://inside.example.com/' } }))
    vi.stubGlobal('fetch', fetched)
    const check = async (hop: URL) => {
      if (hop.hostname === 'inside.example.com') throw new Error('not that one')
    }
    await expect(fetchCheckingRedirects('https://cdn.example.com/', check)).rejects.toThrow('not that one')
    expect(fetched).toHaveBeenCalledOnce()
  })
})

describe('an answer read at most so far', () => {
  it('reads all of a short one, and stops a long one with no length at the limit, leaving the rest unread', async () => {
    expect(await readAtMost(new Response('short'), 10)).toEqual({ bytes: new TextEncoder().encode('short'), cut: false })
    let pulled = 0
    const endless = new ReadableStream<Uint8Array>({ pull: (sent) => (pulled++, sent.enqueue(new Uint8Array(4).fill(7))) })
    const read = await readAtMost(new Response(endless), 10)
    expect([read.bytes.length, read.cut]).toEqual([10, true])
    expect(pulled).toBeLessThan(6)
  })
})
