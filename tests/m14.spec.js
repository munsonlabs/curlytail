// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createServer as createHttpServer, request as nodeRequest } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, createServer } from 'vite'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createKit } from '@curlytail/core'
import { SHARED_MODULES } from '@curlytail/core/shared'
import { ServerError, createHandler } from '@curlytail/server'
import { curlytailServer, fileStorage, toNodeMiddleware } from '@curlytail/server/node'
import { APP_JSON_FORMAT, previewPage, readAppJson } from '@curlytail/builds'
import { defineApp } from '@curlytail/builds/app'
import { curlytail } from '@curlytail/builds/vite'
import coreManifest from '@target/packages/core/package.json'
import { curlytailAliases } from '../aliases.js'

const TREE = process.env.TUTORIAL_TARGET ?? 'workspace'

// What each test opened, closed after it: servers, and folders made for it.
const closing = []
afterEach(async () => {
  while (closing.length) await closing.pop()()
  vi.restoreAllMocks()
})

// An app's folder is inside the tutorial, as an app's is inside its repo, so Vue resolves from it as it would for the app.
const APPS = fileURLToPath(new URL('./.apps/', import.meta.url))

function aFolder(name, inside = tmpdir()) {
  mkdirSync(inside, { recursive: true })
  const folder = realpathSync(mkdtempSync(join(inside, `${name}-`)))
  closing.push(async () => rmSync(folder, { recursive: true, force: true }))
  return folder
}

/** Asks a server on this machine through node:http, which sends the Host it's given, as Node's fetch won't. */
function ask(port, path, { method = 'GET', host, body } = {}) {
  return new Promise((resolve, reject) => {
    const sent = nodeRequest({ port, path, method, headers: host ? { host } : {} }, (res) => {
      const chunks = []
      res.on('data', (chunk) => chunks.push(chunk))
      res.on('end', () => {
        const bytes = Buffer.concat(chunks)
        resolve({ status: res.statusCode, headers: res.headers, bytes, text: bytes.toString('utf8') })
      })
    })
    sent.on('error', reject)
    sent.end(body)
  })
}

function memoryStorage() {
  const files = new Map()
  return { files, answers: async () => true, read: async (key) => files.get(key) ?? null, write: async (key, text) => void files.set(key, text) }
}

const editor = (request) => request.headers.get('x-editor') === 'yes'
const asEditor = { 'x-editor': 'yes' }

describe('milestone 14: the handler', () => {
  const STUDIO = 'https://studio.example.com'
  const serverOver = (storage = memoryStorage(), options = {}) => {
    const handler = createHandler({ auth: editor, ...options })
    return (path, init = {}) => handler.fetch(new Request(`${STUDIO}${path}`, init), { storage })
  }
  const failingWith = (error) => serverOver({ ...memoryStorage(), read: async () => Promise.reject(error) })('/published/stories/index.json')

  it('answers its own paths with the storage each request brings, and nothing for any other path', async () => {
    const storage = memoryStorage()
    const ask = serverOver(storage)
    expect((await ask('/api/published/stories/index.json', { method: 'PUT', headers: asEditor, body: '{"title":"Hello"}' })).status).toBe(201)
    expect(await (await ask('/published/stories/index.json')).json()).toEqual({ title: 'Hello' })
    for (const path of ['/', '/index.html', '/apis', '/published']) expect(await ask(path)).toBeUndefined()
  })

  it('answers a thrown ServerError with its status and its message', async () => {
    const answer = await failingWith(new ServerError('No library called stories.', 404))
    expect(answer.status).toBe(404)
    expect(await answer.json()).toEqual({ error: 'No library called stories.' })
  })

  it('logs any other error, and answers a 500 with a sentence, never its message or its stack', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const answer = await failingWith(new Error('the disk caught fire'))
    const text = await answer.text()
    expect(answer.status).toBe(500)
    expect(JSON.parse(text).error).toMatch(/^The server failed/)
    expect(text).not.toContain('the disk caught fire')
    expect(text).not.toContain('m14.spec')
    expect(log).toHaveBeenCalledWith('[curlytail-server]', expect.objectContaining({ message: 'the disk caught fire' }))
  })

  it('lists each route it answers as { method, path }, as registered', () => {
    expect(createHandler({ auth: editor }).routes()).toEqual(
      expect.arrayContaining([
        { method: 'GET', path: '/published/*' },
        { method: 'PUT', path: '/api/published/*' },
        { method: 'GET', path: '/api/health' },
      ]),
    )
  })

  it('gives the API’s CORS headers to the studio’s own origins, and none to another site', async () => {
    const ask = serverOver(memoryStorage(), { origins: [STUDIO] })
    const from = (origin) => ask('/api/health', { headers: { ...asEditor, origin } })
    expect((await from(STUDIO)).headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
    expect((await from('https://other.example.com')).headers.get('Access-Control-Allow-Origin')).toBeNull()
  })

  it('tells a browser asking first from the studio what it may send, and one from another site nothing', async () => {
    const ask = serverOver(memoryStorage(), { origins: [STUDIO] })
    const asked = (origin) => ask('/api/published/stories/index.json', { method: 'OPTIONS', headers: { origin, 'access-control-request-method': 'PUT' } })
    const fromStudio = await asked(STUDIO)
    const fromElsewhere = await asked('https://other.example.com')
    expect(fromStudio.status).toBe(204)
    expect(fromStudio.headers.get('Access-Control-Allow-Methods')).toContain('PUT')
    expect(fromElsewhere.headers.get('Access-Control-Allow-Origin')).toBeNull()
    expect(fromElsewhere.headers.get('Access-Control-Allow-Methods')).toBeNull()
  })

  it('still lets any address read what’s published', async () => {
    const answer = await serverOver(memoryStorage(), { origins: [STUDIO] })('/published/stories/index.json', { headers: { origin: 'https://app.example.com' } })
    expect(answer.headers.get('Access-Control-Allow-Origin')).toBe('*')
  })
})

describe('milestone 14: the server in Node', () => {
  async function serving(middleware) {
    const passedOn = []
    const server = createHttpServer((req, res) =>
      middleware(req, res, () => {
        passedOn.push(req.url)
        res.end('the rest')
      }),
    )
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    closing.push(() => new Promise((resolve) => server.close(resolve)))
    return { port: server.address().port, passedOn }
  }

  it('answers its own paths as middleware, keeping what’s published as files, and passes any other path to next()', async () => {
    const folder = aFolder('curlytail-server')
    const { port, passedOn } = await serving(toNodeMiddleware(createHandler({ auth: () => true }), fileStorage(folder)))
    expect((await ask(port, '/api/published/stories/index.json', { method: 'PUT', body: '{"title":"Hello"}' })).status).toBe(201)
    expect(readFileSync(join(folder, 'published/stories/index.json'), 'utf8')).toBe('{"title":"Hello"}')
    expect(JSON.parse((await ask(port, '/published/stories/index.json')).text)).toEqual({ title: 'Hello' })
    expect((await ask(port, '/index.html')).text).toBe('the rest')
    expect(passedOn).toEqual(['/index.html'])
  })

  it('carries a request’s body in and an answer’s bytes out as they were, whatever they are', async () => {
    const bytes = new Uint8Array([0, 255, 137, 80, 78, 71, 13, 10, 26, 10])
    const echo = { fetch: async (request) => new Response(await request.arrayBuffer(), { headers: { 'content-type': 'image/png' } }) }
    const { port } = await serving(toNodeMiddleware(echo, fileStorage(aFolder('curlytail-server'))))
    const answer = await ask(port, '/api/echo', { method: 'POST', body: bytes })
    expect(answer.headers['content-type']).toBe('image/png')
    expect([...answer.bytes]).toEqual([...bytes])
  })

  async function devServer(folder) {
    const server = await createServer({
      root: folder,
      configFile: false,
      logLevel: 'silent',
      plugins: [curlytailServer({ folder: join(folder, 'data') })],
      // Vite's own host check let through, so any refusal is the server's.
      server: { port: 0, host: '127.0.0.1', allowedHosts: true, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true },
    })
    await server.listen()
    closing.push(() => server.close())
    return server.httpServer.address().port
  }

  it('runs in Vite’s dev server, answering from files in its folder and leaving the page to Vite', async () => {
    const folder = aFolder('curlytail-studio')
    writeFileSync(join(folder, 'index.html'), '<p>the studio’s page</p>')
    const port = await devServer(folder)
    expect((await ask(port, '/api/published/stories/index.json', { method: 'PUT', body: '{"id":"card"}' })).status).toBe(201)
    expect(readFileSync(join(folder, 'data/published/stories/index.json'), 'utf8')).toBe('{"id":"card"}')
    expect(JSON.parse((await ask(port, '/published/stories/index.json')).text)).toEqual({ id: 'card' })
    expect((await ask(port, '/')).text).toContain('the studio’s page')
  })

  it('lets the API in with no login on localhost, 127.0.0.1 and [::1], and refuses it from any other host', async () => {
    const port = await devServer(aFolder('curlytail-studio'))
    for (const host of ['localhost', '127.0.0.1', '[::1]']) expect((await ask(port, '/api/health', { host: `${host}:${port}` })).status).toBe(200)
    expect((await ask(port, '/api/health', { host: 'example.com' })).status).toBe(403)
    expect((await ask(port, '/api/published/stories/index.json', { host: '192.168.1.20', method: 'PUT', body: '{}' })).status).toBe(403)
  })
})

describe('milestone 14: one Vue, one Curlytail', () => {
  it('shares every module entry of core but the one that shares them, so an entry added and not shared fails here', () => {
    // A stylesheet (./style.css) is an entry but no module: nothing imports it to share.
    const entries = Object.keys(coreManifest.exports).filter((entry) => entry !== './shared' && !entry.endsWith('.css'))
    expect(SHARED_MODULES.filter((id) => id !== 'vue')).toEqual(entries.map((entry) => `@curlytail/core${entry.slice(1)}`))
    expect(SHARED_MODULES).toContain('vue')
  })
})

describe('milestone 14: an app’s install', () => {
  const AT = 'https://app.example.com/curlytail'

  it('reads app.json in its own format, an app with no name named by its id', () => {
    expect(readAppJson({ format: 1, id: 'news', version: 'abc', files: ['studio/index.js'] }, AT)).toMatchObject({
      appJson: { format: 1, id: 'news', name: 'news', version: 'abc', files: ['studio/index.js'] },
    })
  })

  it('reads format 0, which said no format and listed its webviews as ids, each page in its build’s folder', () => {
    expect(readAppJson({ id: 'news', version: 'abc', base: 'abc/', files: [], webviews: ['page'] }, AT)).toMatchObject({
      appJson: { format: 0, webviews: { page: 'abc/webviews/page/' } },
    })
  })

  it('refuses a newer format in a sentence: deploy the studio again', () => {
    expect(readAppJson({ format: APP_JSON_FORMAT + 1, id: 'news', version: 'abc', files: [] }, AT).problem).toBe(
      `${AT}/app.json is format ${APP_JSON_FORMAT + 1}, newer than this studio reads (${APP_JSON_FORMAT}): deploy the studio again.`,
    )
  })

  it('says what isn’t a build’s manifest, never throwing', () => {
    expect(readAppJson('<!doctype html>', AT).problem).toBe(`${AT}/app.json isn't an app build's manifest ({ id, version, files }).`)
    expect(readAppJson(undefined, AT).problem).toBe(`${AT}/app.json isn't an app build's manifest ({ id, version, files }).`)
  })

  it('takes an app’s studio entry as given, its name its id when it has none', () => {
    const kit = createKit({ id: 'news' })
    expect(defineApp({ id: 'news', kit, samples: [] })).toEqual({ id: 'news', name: 'news', kit, samples: [] })
    expect(defineApp({ id: 'news', name: 'News', kit }).name).toBe('News')
  })

  it('refuses an app’s studio entry with a key it doesn’t know, or with no kit, in a sentence', () => {
    const kit = createKit({ id: 'news' })
    expect(() => defineApp({ id: 'news', kit, sample: [] })).toThrow('[curlytail] defineApp: the app has no "sample"')
    expect(() => defineApp({ id: 'news' })).toThrow('[curlytail] defineApp: the app needs its kit, made with createKit.')
    expect(() => defineApp({ id: 'News!', kit })).toThrow('the app needs an id')
  })

  it('fills the preview page’s {library}, {feed}, {origin} and {studio}, from the site’s root or whole', () => {
    const at = { address: 'https://news.example.com/widgets/curlytail', library: 'daily news', studio: 'https://studio.example.com/', feed: 'sport' }
    expect(previewPage('/news.html?library={library}&feed={feed}&from={origin}/samples&studio={studio}', at)).toBe(
      'https://news.example.com/news.html?library=daily%20news&feed=sport&from=https://news.example.com/samples&studio=https://studio.example.com',
    )
    expect(previewPage('https://elsewhere.example.com/?library={library}', at)).toBe('https://elsewhere.example.com/?library=daily%20news')
    expect(previewPage('/?feed={feed}', { ...at, feed: undefined })).toBe('https://news.example.com/?feed=all')
    expect(previewPage(undefined, at)).toBeUndefined()
  })
})

describe('milestone 14: the curlytail() plugin', () => {
  // The shared modules looked up on the page: `globalThis["__curlytail"]` as built for development, `.__curlytail` minified.
  const LOADS_CORE = /globalThis(\.__curlytail|\["__curlytail"\])\.load\("@curlytail\/core"\)/

  /** A made-up app: a studio entry importing Curlytail and a file of its own, whose label a test can change. */
  function anApp() {
    const root = aFolder('app', APPS)
    writeFileSync(join(root, 'label.js'), "export const label = 'News'\n")
    writeFileSync(
      join(root, 'studio.js'),
      [
        "import { createKit } from '@curlytail/core'",
        "import { defineApp } from '@curlytail/builds/app'",
        "import { label } from './label.js'",
        '',
        "export default defineApp({ id: 'news', name: label, kit: createKit({ id: 'news' }) })",
        '',
      ].join('\n'),
    )
    return root
  }

  const config = (root) => ({ root, configFile: false, logLevel: 'silent', resolve: { alias: curlytailAliases(TREE) } })
  const relabel = (root) => writeFileSync(join(root, 'label.js'), "export const label = 'News today'\n")

  async function serving(root) {
    const server = await createServer({
      ...config(root),
      mode: 'development',
      plugins: [curlytail({ id: 'news', entry: './studio.js' })],
      server: { port: 0, host: '127.0.0.1', hmr: false },
      optimizeDeps: { noDiscovery: true },
    })
    await server.listen()
    closing.push(() => server.close())
    const { port } = server.httpServer.address()
    return (path) => fetch(`http://127.0.0.1:${port}${path}`)
  }

  async function versionOnceBuilt(ask, unlike) {
    let version
    await vi.waitFor(
      async () => {
        const answer = await ask('/curlytail/app.json')
        version = answer.ok ? (await answer.json()).version : undefined
        expect(version).toBeDefined()
        expect(version).not.toBe(unlike)
      },
      { timeout: 30_000, interval: 200 },
    )
    return version
  }

  it('stops with a sentence for options it can’t use', () => {
    expect(() => curlytail(undefined)).toThrow("[curlytail] curlytail(): give it the app's options: curlytail({ id, entry, … }).")
    expect(() => curlytail({ id: 'News!', entry: './studio.js' })).toThrow("[curlytail] curlytail(): it needs an id: the app's")
    expect(() => curlytail({ id: 'news' })).toThrow("[curlytail] curlytail(): it needs entry: the app's studio entry")
    expect(() => curlytail({ id: 'news', entry: './studio.js', at: 'curlytail' })).toThrow(
      "[curlytail] curlytail(): at is the path it's installed at, from the site's root (/curlytail/).",
    )
  })

  it('serves the install at /curlytail/ in vite dev, to any origin, and changes its version when the app changes', async () => {
    const root = anApp()
    const ask = await serving(root)
    const first = await versionOnceBuilt(ask)
    const answer = await ask('/curlytail/app.json')
    expect(answer.headers.get('access-control-allow-origin')).toBe('*')
    const appJson = await answer.json()
    expect(appJson).toMatchObject({ format: 1, id: 'news', name: 'news', version: first })
    expect(appJson.files).toContain('studio/index.js')
    expect(await (await ask('/curlytail/studio/index.js')).text()).toMatch(LOADS_CORE)

    relabel(root)
    expect(await versionOnceBuilt(ask, first)).not.toBe(first)
    expect(await (await ask('/curlytail/studio/index.js')).text()).toContain('News today')
  }, 60_000)

  it('stops rebuilding once a server with no HTTP server of its own, in middleware mode, is closed', async () => {
    const root = anApp()
    const server = await createServer({
      ...config(root),
      mode: 'development',
      appType: 'custom',
      plugins: [curlytail({ id: 'news', entry: './studio.js' })],
      server: { middlewareMode: true, hmr: false },
      optimizeDeps: { noDiscovery: true },
    })
    const appJson = join(root, 'node_modules', '.curlytail', 'news', 'app.json')
    const version = () => JSON.parse(readFileSync(appJson, 'utf8')).version
    await vi.waitFor(() => expect(version()).toBeDefined(), { timeout: 30_000, interval: 200 })
    const built = version()
    await server.close()

    relabel(root)
    await new Promise((resolve) => setTimeout(resolve, 3_000))
    expect(version()).toBe(built)
  }, 60_000)

  it('writes the install into the site in vite build, Vue and Curlytail left for the studio’s page', async () => {
    const root = anApp()
    await build({
      ...config(root),
      plugins: [curlytail({ id: 'news', entry: './studio.js', at: '/widgets/' })],
      build: { outDir: 'dist', lib: { entry: './label.js', formats: ['es'] } },
    })
    const appJson = JSON.parse(readFileSync(join(root, 'dist', 'widgets', 'app.json'), 'utf8'))
    expect(appJson).toEqual(expect.objectContaining({ format: 1, id: 'news', name: 'news', version: expect.stringMatching(/^[0-9a-f]{12}$/) }))
    expect(appJson.files).toContain('studio/index.js')
    // In the folder of its version, once the install has one (#115).
    const entry = readFileSync(join(root, 'dist', 'widgets', appJson.base ?? '', 'studio', 'index.js'), 'utf8')
    expect(entry).toMatch(LOADS_CORE)
    expect(entry).not.toContain('data-node-id')
  }, 60_000)
})
