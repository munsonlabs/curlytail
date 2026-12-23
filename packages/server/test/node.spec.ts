// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { type IncomingHttpHeaders, type IncomingMessage, type Server, type ServerResponse, createServer, request as nodeRequest } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { createServer as createViteServer } from 'vite-plus'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { createHandler, localOnly } from '../src/index'
import { curlytailServer, fileStorage, toNodeMiddleware } from '../src/node/index'
import type { ServerModule } from '../src/types/index'

interface Answer {
  status: number
  headers: IncomingHttpHeaders
  bytes: Buffer
  text: string
}

// Through node:http, as Node's fetch won't send a Host of its own.
function ask(
  port: number,
  path: string,
  { method = 'GET', host, body, headers = {} }: { method?: string; host?: string; body?: Uint8Array | string; headers?: Record<string, string> } = {},
) {
  return new Promise<Answer>((resolve, reject) => {
    const sent = nodeRequest({ port, path, method, headers: { ...headers, ...(host && { host }) } }, (res) => {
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

// A body sent in pieces with no Content-Length, as a chunked upload is; what the server answers, though it may close
// before the last piece is sent.
function askInPieces(port: number, path: string, pieces: string[]) {
  return new Promise<Answer & { closed: boolean }>((resolve, reject) => {
    let answered = false
    const sent = nodeRequest({ port, path, method: 'POST', headers: { 'content-type': 'application/json' } }, (res) => {
      answered = true
      const chunks: Buffer[] = []
      res.on('data', (chunk) => chunks.push(chunk))
      res.on('end', () => {
        const bytes = Buffer.concat(chunks)
        const closed = res.headers.connection === 'close'
        resolve({ status: res.statusCode ?? 0, headers: res.headers, bytes, text: bytes.toString('utf8'), closed })
      })
    })
    sent.on('error', (error) => answered || reject(error))
    for (const piece of pieces) sent.write(piece)
    sent.end()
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

    expect((await ask(port, '/api/published/hello.json', { method: 'PUT', body: '{"title":"Hello"}' })).status).toBe(201)
    expect(readFileSync(join(folder, 'published/hello.json'), 'utf8')).toBe('{"title":"Hello"}')
    expect(JSON.parse((await ask(port, '/published/hello.json')).text)).toEqual({ title: 'Hello' })
    expect((await ask(port, '/index.html')).text).toBe('the rest')
    expect(passedOn).toEqual(['/index.html'])
  })

  it('refuses a request naming this machine as its host that came from another, as Vite served to the network gets', async () => {
    const middleware = toNodeMiddleware(createHandler({ auth: localOnly }), fileStorage(aFolder()))
    const fromTheNetwork = { method: 'GET', url: '/api/me', headers: { host: 'localhost:5197' }, socket: { remoteAddress: '192.168.1.20' } }
    const answered = new Promise<{ status: number; body: string }>((resolve) => {
      const written: Uint8Array[] = []
      const res = {
        req: { complete: true },
        statusCode: 0,
        setHeader: () => {},
        once: () => {},
        write: (chunk: Uint8Array) => written.push(chunk),
        end: () => resolve({ status: res.statusCode, body: Buffer.concat(written).toString('utf8') }),
      }
      middleware(fromTheNetwork as unknown as IncomingMessage, res as unknown as ServerResponse, () => resolve({ status: 0, body: 'passed on' }))
    })
    expect(await answered).toEqual({ status: 403, body: '{"error":"This request names this machine as its host but came from another."}' })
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

  it('refuses a chunked body over its limit having read no more than that, closing the connection, and answers the next', async () => {
    const { port } = await serving(toNodeMiddleware(createHandler({ auth: letEveryoneIn, bodyLimit: 1024 }), fileStorage(aFolder())))
    const refused = await askInPieces(port, '/api/published/big.json', ['{"words":"', 'a'.repeat(2000), '"}'])
    expect(refused.status).toBe(413)
    expect(JSON.parse(refused.text).error).toBe('This request’s body is over 1 KB, the most this studio takes.')
    expect(refused.closed).toBe(true)
    expect((await ask(port, '/api/health')).status).toBe(200)
  })

  it('tags what’s published, a 304 when it’s unchanged, and gzips it for a reader that takes gzip; the API neither', async () => {
    const folder = aFolder()
    const { port } = await serving(toNodeMiddleware(createHandler({ auth: letEveryoneIn }), fileStorage(folder)))
    const index = JSON.stringify({ widgets: Array.from({ length: 50 }, (_, at) => ({ id: `widget-${at}`, name: 'A widget' })) })
    await fileStorage(folder).write('published/stories/index.json', index)

    const zipped = await ask(port, '/published/stories/index.json', { headers: { 'accept-encoding': 'gzip' } })
    expect(zipped.headers['content-encoding']).toBe('gzip')
    expect(zipped.headers.vary).toBe('accept-encoding')
    expect(gunzipSync(zipped.bytes).toString('utf8')).toBe(index)
    const tag = zipped.headers.etag!
    expect(tag).toMatch(/^W\//)
    const unchanged = await ask(port, '/published/stories/index.json', { headers: { 'if-none-match': tag, 'accept-encoding': 'gzip' } })
    expect([unchanged.status, unchanged.bytes.length]).toEqual([304, 0])
    expect((await ask(port, '/published/stories/index.json')).text).toBe(index)
    const api = await ask(port, '/api/health', { headers: { 'accept-encoding': 'gzip' } })
    expect([api.headers.etag, api.headers['content-encoding']]).toEqual([undefined, undefined])
  })

  it('leaves the body of a request it passes on to next()', async () => {
    const handler = createHandler({ auth: letEveryoneIn })
    const server: Server = createServer((req, res) =>
      toNodeMiddleware(handler, fileStorage(aFolder()))(req, res, () => {
        const chunks: Buffer[] = []
        req.on('data', (chunk) => chunks.push(chunk))
        req.on('end', () => res.end(Buffer.concat(chunks)))
      }),
    )
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    closing.push(() => new Promise((resolve) => server.close(resolve)))
    const { port } = server.address() as AddressInfo
    expect((await ask(port, '/elsewhere', { method: 'POST', body: 'kept' })).text).toBe('kept')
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

    expect((await ask(port, '/api/me', { host: `localhost:${port}` })).status).toBe(200)
    expect((await ask(port, '/api/me', { host: `127.0.0.1:${port}` })).status).toBe(200)
    const fromElsewhere = await ask(port, '/api/me', { host: 'example.com' })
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
