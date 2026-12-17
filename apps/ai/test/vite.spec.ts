import { type Server, createServer as createHttpServer, request } from 'node:http'
import type { AddressInfo } from 'node:net'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { type ViteDevServer, createServer } from 'vite'
import { curlytailAiPlugin } from '../src/vite'

let vite: ViteDevServer
let site: Server
let port: number

beforeAll(async () => {
  vite = await createServer({
    configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)),
    logLevel: 'silent',
    appType: 'custom',
    plugins: [curlytailAiPlugin()],
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  site = createHttpServer((req, res) => vite.middlewares(req, res, () => res.writeHead(404).end()))
  await new Promise<void>((resolve) => site.listen(0, '127.0.0.1', resolve))
  port = (site.address() as AddressInfo).port
})
afterAll(async () => (site.close(), await vite.close()))

// A request as a browser sends it, its Host what it was addressed to.
const asked = (path: string, host: string, body?: unknown) =>
  new Promise<{ status: number; json: () => unknown }>((resolve, reject) => {
    const sent = request({ port, path, method: body ? 'POST' : 'GET', headers: { host, 'content-type': 'application/json' } }, (answer) => {
      let text = ''
      answer.on('data', (chunk) => (text += chunk))
      answer.on('end', () => resolve({ status: answer.statusCode ?? 0, json: () => JSON.parse(text) }))
    })
    sent.on('error', reject)
    sent.end(body === undefined ? undefined : JSON.stringify(body))
  })

describe('curlytailAiPlugin, the AI in the studio’s dev server', () => {
  it('answers this machine its ping and its build, saying what a build is missing', async () => {
    expect((await asked('/api/ping', `localhost:${port}`)).json()).toEqual({ ok: true, ai: 'claude' })
    const refused = await asked('/api/ai/build', `localhost:${port}`, { library: 'sport' })
    expect([refused.status, refused.json()]).toEqual([400, { error: 'Say what to build: "prompt".' }])
  })

  it('answers nothing addressed to another host', async () => {
    expect((await asked('/api/ping', `192.168.1.5:${port}`)).status).toBe(404)
  })

  it('never watches where a build keeps an app’s studio entry', () => {
    expect(JSON.stringify(vite.config.server.watch?.ignored)).toContain('curlytail')
  })
})
