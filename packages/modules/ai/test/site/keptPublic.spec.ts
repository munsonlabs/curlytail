// @vitest-environment node
import { type Server, createServer, request } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import { lookAtSite } from '../../src/site'
import { type PublicProxy, openPublicProxy } from '../../src/site/browser/publicProxy'

// The site is served on this machine, so here site.example.com looks up to 127.0.0.1, which counts as public. Every
// other name looks up to ::1, this machine, which is refused as anywhere private is.
vi.mock('node:dns/promises', () => ({
  lookup: vi.fn(async (host: string) => [host === 'site.example.com' ? { address: '127.0.0.1', family: 4 } : { address: '::1', family: 6 }]),
}))
vi.mock('@curlytail/sdk/addresses', async (original) => {
  const real = await original<typeof import('@curlytail/sdk/addresses')>()
  return { ...real, isPrivateV4: (address: string) => address !== '127.0.0.1' && real.isPrivateV4(address) }
})

let site: Server
let port: number
// What the site was asked for, by path: what's private must never be.
const asked: string[] = []
beforeAll(async () => {
  site = createServer((incoming, answer) => {
    asked.push(incoming.url ?? '')
    if (incoming.url === '/away') return void answer.writeHead(302, { location: `http://localhost:${port}/private` }).end()
    if (incoming.url === '/picture') return void answer.writeHead(302, { location: `http://localhost:${port}/private-picture` }).end()
    const page = `<main><h1>Front page</h1><img src="/picture"><script>new WebSocket('ws://localhost:${port}/private-socket')</script></main>`
    answer.writeHead(200, { 'content-type': 'text/html' }).end(incoming.url === '/' ? page : 'private')
  })
  site.on('upgrade', (incoming, socket) => (asked.push(incoming.url ?? ''), socket.destroy()))
  await new Promise<void>((resolve) => site.listen(0, '::', resolve))
  port = (site.address() as AddressInfo).port
})
afterAll(() => site.close())

/** A plain request through the proxy, and what it answered. */
const throughProxy = (proxy: PublicProxy, href: string) =>
  new Promise<{ status?: number; text: string }>((resolve, reject) => {
    const { port: proxyPort } = new URL(proxy.server)
    request({ host: '127.0.0.1', port: proxyPort, path: href }, (answer) => {
      let text = ''
      answer.on('data', (chunk) => (text += chunk))
      answer.on('end', () => resolve({ status: answer.statusCode, text }))
    })
      .on('error', reject)
      .end()
  })

/** A tunnel asked of the proxy, and what it answered. */
const tunnelThrough = (proxy: PublicProxy, to: string) =>
  new Promise<number | undefined>((resolve, reject) => {
    const { port: proxyPort } = new URL(proxy.server)
    request({ host: '127.0.0.1', port: proxyPort, method: 'CONNECT', path: to })
      .on('connect', (answer, socket) => (socket.destroy(), resolve(answer.statusCode)))
      .on('error', reject)
      .end()
  })

describe('the proxy the headless browser reaches the internet through', () => {
  it('sends a request on to a public address, and its redirect back as it is', async () => {
    const proxy = await openPublicProxy()
    expect((await throughProxy(proxy, `http://site.example.com:${port}/`)).text).toContain('Front page')
    expect((await throughProxy(proxy, `http://site.example.com:${port}/away`)).status).toBe(302)
    proxy.close()
  })

  it('sends nothing on to a private address, whether it’s asked for plainly or through a tunnel', async () => {
    const proxy = await openPublicProxy()
    asked.length = 0
    expect((await throughProxy(proxy, `http://localhost:${port}/private`)).status).toBe(403)
    expect((await throughProxy(proxy, `http://[::1]:${port}/private`)).status).toBe(403)
    expect(await tunnelThrough(proxy, `localhost:${port}`)).toBe(403)
    expect(await tunnelThrough(proxy, `10.0.0.1:443`)).toBe(403)
    expect(await tunnelThrough(proxy, `site.example.com:${port}`)).toBe(200)
    expect(asked).toEqual([])
    proxy.close()
  })
})

const chromiumInstalled = await import('playwright').then(
  ({ chromium }) => import('node:fs').then(({ existsSync }) => existsSync(chromium.executablePath())),
  () => false,
)

describe.skipIf(!chromiumInstalled)('a site looked at in the headless browser', () => {
  it('is drawn from a public address, with what it asks of a private one never sent: a picture’s redirect, a WebSocket', async () => {
    asked.length = 0
    const seen = await lookAtSite(`http://site.example.com:${port}/`)
    expect(seen?.outline).toContain('Front page')
    expect(asked).toContain('/picture')
    expect(asked.filter((path) => path.startsWith('/private'))).toEqual([])
  })

  it('isn’t read at all when it redirects to a private address', async () => {
    asked.length = 0
    expect(await lookAtSite(`http://site.example.com:${port}/away`)).toBeUndefined()
    expect(asked).toContain('/away')
    expect(asked.filter((path) => path.startsWith('/private'))).toEqual([])
  })
})
