// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { type IncomingHttpHeaders, type Server, createServer, request as nodeRequest } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer as createViteServer } from 'vite-plus'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { createHandler } from '../src/index'
import { curlytailServer, fileStorage, toNodeMiddleware } from '../src/node/index'
import type { ServerModule } from '../src/types/index'

interface Answer {
  status: number
  headers: IncomingHttpHeaders
  bytes: Buffer
  text: string
}

// Through node:http, as Node's fetch won't send a Host of its own.
function ask(port: number, path: string, { method = 'GET', host, body }: { method?: string; host?: string; body?: Uint8Array | string } = {}) {
  return new Promise<Answer>((resolve, reject) => {
    const sent = nodeRequest({ port, path, method, headers: host ? { host } : {} }, (res) => {
      const chunks: Buffer[] = []
      res.on('data', (chunk) => chunks.push(chunk))
      res.on('end', () => {
        const bytes = Buffer.concat(chunks)
        resolve({ status: res.statusCode ?? 0, headers: res.headers, bytes, text: bytes.toString('utf8') })
      })
    })
    sent.on('error', reject)
    sent.end(body)
  })
}

const closing: (() => Promise<unknown>)[] = []
afterEach(async () => {
  while (closing.length) await closing.pop()!()
})

function aFolder() {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-server-'))
  closing.push(async () => rmSync(folder, { recursive: true, force: true }))
  return folder
}

async function serving(middleware: ReturnType<typeof toNodeMiddleware>) {
  const passedOn: string[] = []
  const server: Server = createServer((req, res) =>
    middleware(req, res, () => {
      passedOn.push(req.url ?? '')
      res.end('the rest')
    }),
  )
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  closing.push(() => new Promise((resolve) => server.close(resolve)))
  return { port: (server.address() as AddressInfo).port, passedOn }
}

const letEveryoneIn = () => true

describe('the server as Node middleware', () => {
  it('answers its own paths, keeping what’s published as files, and passes any other to next()', async () => {
    const folder = aFolder()
    const { port, passedOn } = await serving(toNodeMiddleware(createHandler({ auth: letEveryoneIn }), fileStorage(folder)))

    expect((await ask(port, '/api/published/stories/index.json', { method: 'PUT', body: '{"title":"Hello"}' })).status).toBe(201)
    expect(readFileSync(join(folder, 'published/stories/index.json'), 'utf8')).toBe('{"title":"Hello"}')
    expect(JSON.parse((await ask(port, '/published/stories/index.json')).text)).toEqual({ title: 'Hello' })
    expect((await ask(port, '/index.html')).text).toBe('the rest')
    expect(passedOn).toEqual(['/index.html'])
  })

  it('carries a request’s body in and an answer’s bytes out as they were, whatever they are', async () => {
    const bytes = new Uint8Array([0, 255, 137, 80, 78, 71, 13, 10, 26, 10])
    const echo = {
      fetch: async (request: Request) => new Response(await request.arrayBuffer(), { headers: { 'content-type': 'image/png' } }),
    }
    const { port } = await serving(toNodeMiddleware(echo, fileStorage(aFolder())))
    const answer = await ask(port, '/api/echo', { method: 'POST', body: bytes })

    expect(answer.headers['content-type']).toBe('image/png')
    expect([...answer.bytes]).toEqual([...bytes])
  })
})

describe('the server in Vite’s dev server', () => {
  async function devServer(folder: string, modules: ServerModule[] = []) {
    const server = await createViteServer({
      root: folder,
      configFile: false,
      logLevel: 'silent',
      plugins: [curlytailServer({ folder: join(folder, 'data'), modules })],
      // Vite's own host check let through, so any refusal is the server's.
      server: { port: 0, host: '127.0.0.1', allowedHosts: true, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true },
    })
    await server.listen()
    closing.push(() => server.close())
    return (server.httpServer!.address() as AddressInfo).port
  }

  it('answers /api/ and /published/ from files in its data folder, and leaves the page to Vite', async () => {
    const folder = aFolder()
    writeFileSync(join(folder, 'index.html'), '<p>the studio’s page</p>')
    const port = await devServer(folder)

    expect(JSON.parse((await ask(port, '/api/health')).text)).toEqual({ ok: true, storage: true })
    expect((await ask(port, '/api/published/sample.json', { method: 'PUT', body: '{"id":"card"}' })).status).toBe(201)
    expect(readFileSync(join(folder, 'data/published/sample.json'), 'utf8')).toBe('{"id":"card"}')
    expect(JSON.parse((await ask(port, '/published/sample.json')).text)).toEqual({ id: 'card' })
    expect((await ask(port, '/')).text).toContain('the studio’s page')
  })

  it('lets in the API with no login on localhost or 127.0.0.1, and refuses it from any other host', async () => {
    const port = await devServer(aFolder())

    expect((await ask(port, '/api/health', { host: `localhost:${port}` })).status).toBe(200)
    expect((await ask(port, '/api/health', { host: `127.0.0.1:${port}` })).status).toBe(200)
    const fromElsewhere = await ask(port, '/api/health', { host: 'example.com' })
    expect(fromElsewhere.status).toBe(403)
    expect(JSON.parse(fromElsewhere.text).error).toContain('locked')
    expect((await ask(port, '/api/published/sample.json', { host: '192.168.1.20', method: 'PUT', body: '{}' })).status).toBe(403)
  })

  it('answers each module’s routes under /api/<name>/', async () => {
    const notes: ServerModule = { name: 'notes', routes: (router) => router.get('/', async () => Response.json({ notes: ['first'] })) }
    const port = await devServer(aFolder(), [notes])
    expect(JSON.parse((await ask(port, '/api/notes/')).text)).toEqual({ notes: ['first'] })
  })
})
