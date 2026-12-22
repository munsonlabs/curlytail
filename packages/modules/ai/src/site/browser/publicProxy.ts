import { type IncomingMessage, type ServerResponse, createServer, request as requestTo } from 'node:http'
import type { AddressInfo } from 'node:net'
import { connect } from 'node:net'
import type { Duplex } from 'node:stream'
import { publicAddresses } from '../public/address'

// A proxy on this machine that the headless browser sends everything through, so it reaches public addresses alone.
// A redirect, a service worker's fetch and a WebSocket are each a request of their own, and each is checked here.

export interface PublicProxy {
  /** Where the browser finds the proxy: `http://127.0.0.1:<port>`. */
  server: string
  close(): void
}

/**
 * The address a host is reached at, or nothing when it isn't on the public internet. The request goes to the address
 * checked, so a name can't look up to a public address for the check and a private one for the request.
 */
const publicAddressOf = (hostname: string): Promise<string | undefined> =>
  publicAddresses(hostname).then(
    (found) => found[0],
    () => undefined,
  )

/** A plain http request, sent on to its host when it's public, and its answer sent back as it is: a redirect too. */
async function sendOn(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const url = URL.canParse(request.url ?? '') ? new URL(request.url!) : undefined
  const address = url?.protocol === 'http:' ? await publicAddressOf(url.hostname) : undefined
  if (!url || !address) return void response.writeHead(403).end()
  const sent = requestTo({
    host: address,
    port: url.port || 80,
    path: `${url.pathname}${url.search}`,
    method: request.method,
    headers: request.headers,
  })
  sent.on('response', (answer) => {
    response.writeHead(answer.statusCode ?? 502, answer.headers)
    answer.pipe(response)
  })
  sent.on('error', () => response.destroy())
  request.pipe(sent)
}

/** An https request or a WebSocket, which asks for a tunnel to its host: opened when the host is public. */
async function tunnel(request: IncomingMessage, browser: Duplex, head: Buffer): Promise<void> {
  browser.on('error', () => browser.destroy())
  const target = `https://${request.url}`
  const url = URL.canParse(target) ? new URL(target) : undefined
  const address = url && (await publicAddressOf(url.hostname))
  if (!url || !address) return void browser.end('HTTP/1.1 403 Forbidden\r\n\r\n')
  const site = connect(Number(url.port) || 443, address, () => {
    browser.write('HTTP/1.1 200 Connection Established\r\n\r\n')
    site.write(head)
    site.pipe(browser)
    browser.pipe(site)
  })
  site.on('error', () => browser.destroy())
  browser.on('close', () => site.destroy())
}

/** A proxy listening on this machine for the one browser it's opened for, until it's closed. */
export async function openPublicProxy(): Promise<PublicProxy> {
  const proxy = createServer((request, response) => void sendOn(request, response))
  proxy.on('connect', (request: IncomingMessage, browser: Duplex, head: Buffer) => void tunnel(request, browser, head))
  await new Promise<void>((resolve) => proxy.listen(0, '127.0.0.1', resolve))
  const { port } = proxy.address() as AddressInfo
  return {
    server: `http://127.0.0.1:${port}`,
    close: () => {
      proxy.close()
      proxy.closeAllConnections()
    },
  }
}
