// @vitest-environment node
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build, createLogger, createServer } from 'vite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { curlytail, sharedFromThePage, type CurlytailOptions } from '@curlytail/builds/vite'
import { shareModules } from '@curlytail/core/shared'
import { importFromSource, sourceResolve } from '@munsonlabs/shipkit/vite/shared'

const FIXTURE = fileURLToPath(new URL('./fixtures/app/', import.meta.url))
// Inside the repo, as an app's folder is, so its packages resolve as they would for it.
const APPS = fileURLToPath(new URL('./.apps/', import.meta.url))

// Nothing outside a test names its build: no pipeline's APP_LABEL, and git looks for no repository above an app's folder,
// so a tag on this repo's commit never labels it.
beforeEach(() => {
  vi.stubEnv('APP_LABEL', '')
  vi.stubEnv('GIT_CEILING_DIRECTORIES', APPS)
})

const closing: (() => Promise<unknown>)[] = []
afterEach(async () => {
  vi.unstubAllEnvs()
  while (closing.length) await closing.pop()!()
})

function anApp() {
  mkdirSync(APPS, { recursive: true })
  const root = mkdtempSync(join(APPS, 'app-'))
  cpSync(FIXTURE, root, { recursive: true })
  closing.push(async () => rmSync(APPS, { recursive: true, force: true }))
  return root
}

const config = (root: string) => ({ root, configFile: false as const, logLevel: 'silent' as const, ...sourceResolve() })

const SHARING = `import { createKit } from '@curlytail/core'
import { clone, notInCore } from '@curlytail/core/editing'
import { defineStudioEntry } from '@curlytail/builds/entry'
import { ref } from 'vue'
export default defineStudioEntry({ id: 'news', kit: createKit({ id: 'news' }) })
export const kitId = () => createKit({ id: 'news' }).id
export const copied = () => clone({ count: ref(1).value })
export const missing = () => notInCore()
`

// A site of one module, built with the plugin: what's installed is all a test reads of it.
const siteWith = (root: string, options: CurlytailOptions) => ({
  ...config(root),
  plugins: [curlytail(options)],
  build: { outDir: 'dist', lib: { entry: './label.ts', formats: ['es' as const] } },
})

const installedAt = (root: string, at = 'curlytail') => JSON.parse(readFileSync(join(root, 'dist', at, 'app.json'), 'utf8'))

async function serving(root: string, options: CurlytailOptions = { id: 'news', entry: './studio.ts' }) {
  const server = await createServer({ ...config(root), plugins: [curlytail(options)], server: { port: 0 } })
  await server.listen()
  closing.push(() => server.close())
  const { port } = server.httpServer!.address() as AddressInfo
  return (path: string) => fetch(`http://localhost:${port}${path}`)
}

async function versionOnceBuilt(ask: (path: string) => Promise<Response>, unlike?: string) {
  let version: string | undefined
  await vi.waitFor(
    async () => {
      const answer = await ask('/curlytail/app.json')
      version = answer.ok ? (await answer.json()).version : undefined
      expect(version).toBeDefined()
      expect(version).not.toBe(unlike)
    },
    { timeout: 30_000, interval: 200 },
  )
  return version!
}

describe('the curlytail() plugin', () => {
  it('stops with a sentence for options it can’t use', () => {
    expect(() => curlytail(undefined as never)).toThrow("[curlytail] curlytail(): give it the app's options: curlytail({ id, entry, … }).")
    expect(() => curlytail({ id: 'News!', entry: './studio.ts' })).toThrow(
      "it needs an id: the app's, in lowercase letters, digits and dashes (stories).",
    )
    expect(() => curlytail({ id: 'news' } as never)).toThrow("it needs entry: the app's studio entry")
    expect(() => curlytail({ id: 'news', entry: './studio.ts', base: 'curlytail' })).toThrow(
      "base is the path it's installed at, from the site's root (/curlytail/).",
    )
    expect(() => curlytail({ id: 'news', entry: './studio.ts', preview: 'news.html' })).toThrow('preview is the page that shows a library')
    expect(() => curlytail({ id: 'news', entry: './studio.ts', webviews: { 'Story page': './page' } })).toThrow(
      "webviews are each webview's page by its id",
    )
    for (const webviewPreviews of [{ page: 'feed=x' }, { other: '?feed=x' }] as Record<string, string>[])
      expect(() => curlytail({ id: 'news', entry: './studio.ts', webviews: { page: './page' }, webviewPreviews })).toThrow(
        "webviewPreviews are the query a webview's page is previewed with",
      )
    for (const webviewsBase of ['news/webviews', '/curlytail/pages/'])
      expect(() => curlytail({ id: 'news', entry: './studio.ts', webviewsBase })).toThrow("webviewsBase is where the webviews' pages go")
  })

  it('serves the install in vite dev, to any origin, its version changing as the app does', async () => {
    const root = anApp()
    const ask = await serving(root)
    const first = await versionOnceBuilt(ask)
    const answer = await ask('/curlytail/app.json')
    expect(answer.headers.get('access-control-allow-origin')).toBe('*')
    expect(await answer.json()).toMatchObject({ format: 1, id: 'news', name: 'news', files: ['studio/index.js', 'studio/kit.json'] })
    expect(Object.keys((await (await ask('/curlytail/studio/kit.json')).json()).blocks)).toContain('Text')
    expect(await (await ask('/curlytail/studio/index.js')).text()).toContain('globalThis["__curlytail"].load("@curlytail/core")')

    writeFileSync(join(root, 'label.ts'), "export const label = 'News today'\n")
    expect(await versionOnceBuilt(ask, first)).not.toBe(first)
    expect(await (await ask('/curlytail/studio/index.js')).text()).toContain('News today')
  }, 60_000)

  it('stops rebuilding the install once a server with no HTTP server of its own is closed', async () => {
    const root = anApp()
    const server = await createServer({
      ...config(root),
      appType: 'custom',
      plugins: [curlytail({ id: 'news', entry: './studio.ts' })],
      server: { middlewareMode: true },
    })
    const appJson = join(root, 'node_modules', '.curlytail', 'news', 'app.json')
    const version = () => JSON.parse(readFileSync(appJson, 'utf8')).version as string
    await vi.waitFor(() => expect(version()).toBeDefined(), { timeout: 30_000, interval: 200 })
    const built = version()
    await server.close()

    writeFileSync(join(root, 'label.ts'), "export const label = 'News today'\n")
    await new Promise((resolve) => setTimeout(resolve, 3_000))
    expect(version()).toBe(built)
  }, 60_000)

  it('names its studio entry, and keeps no install for a server that watches nothing, which only loads modules', async () => {
    const root = anApp()
    const server = await createServer({
      ...config(root),
      appType: 'custom',
      plugins: [curlytail({ id: 'news', entry: './studio.ts' })],
      server: { middlewareMode: true, watch: null },
    })
    closing.push(() => server.close())
    const plugin = server.config.plugins.find((each) => each.name === 'curlytail')!
    expect(plugin.api.studioEntry()).toBe(join(server.config.root, 'studio.ts'))
    await new Promise((resolve) => setTimeout(resolve, 1_000))
    expect(existsSync(join(root, 'node_modules', '.curlytail'))).toBe(false)
  })

  it('writes the install into the site in vite build, its files in a folder of their version and app.json saying which', async () => {
    const root = anApp()
    await build(siteWith(root, { id: 'news', entry: './studio.ts', base: '/widgets/' }))
    const appJson = installedAt(root, 'widgets')
    expect(appJson).toEqual({
      format: 1,
      id: 'news',
      name: 'news',
      version: expect.stringMatching(/^[0-9a-f]{12}$/),
      base: `${appJson.version}/`,
      files: ['studio/index.js', 'studio/kit.json'],
    })
    const entry = readFileSync(join(root, 'dist', 'widgets', appJson.version, 'studio', 'index.js'), 'utf8')
    expect(entry).toContain('globalThis.__curlytail.load("@curlytail/core")')
    expect(entry).not.toContain('createKit(')
    const kit = JSON.parse(readFileSync(join(root, 'dist', 'widgets', appJson.version, 'studio', 'kit.json'), 'utf8'))
    expect(Object.keys(kit.blocks)).toContain('Text')
  }, 60_000)

  it('gives the same version folder to a build with no change, and another once the app changes', async () => {
    const root = anApp()
    const versionBuilt = async () => (await build(siteWith(root, { id: 'news', entry: './studio.ts' })), installedAt(root).version)
    const first = await versionBuilt()
    expect(await versionBuilt()).toBe(first)
    writeFileSync(join(root, 'label.ts'), "export const label = 'News today'\n")
    expect(await versionBuilt()).not.toBe(first)
  }, 120_000)

  it('writes what each webview’s kit can draw beside the studio entry’s, for its parts to be checked against', async () => {
    const root = anApp()
    await build(siteWith(root, { id: 'news', entry: './webviews.ts' }))
    const { version, files } = installedAt(root)
    expect(files).toEqual(['studio/index.js', 'studio/kit.json', 'webviews/story-page/kit.json'])
    expect(
      Object.keys(JSON.parse(readFileSync(join(root, 'dist', 'curlytail', version, 'webviews', 'story-page', 'kit.json'), 'utf8')).sources),
    ).toContain('story')
  }, 60_000)

  it('builds each webview’s page into the install beside its kit, app.json saying where, the page told where its install is', async () => {
    const root = anApp()
    await build(siteWith(root, { id: 'news', entry: './webviews.ts', webviews: { 'story-page': './page' } }))
    const { version, files, webviews } = installedAt(root)
    expect(webviews).toEqual({ 'story-page': `${version}/webviews/story-page/` })
    expect(files).toEqual(expect.arrayContaining(['webviews/story-page/index.html', 'webviews/story-page/kit.json']))
    const page = join(root, 'dist', 'curlytail', version, 'webviews', 'story-page')
    const script = files.find((file: string) => file.startsWith('webviews/story-page/') && file.endsWith('.js'))
    expect(readFileSync(join(page, 'index.html'), 'utf8')).toContain(`src="./${script.slice('webviews/story-page/'.length)}"`)
    expect(readFileSync(join(root, 'dist', 'curlytail', version, script), 'utf8')).toContain('../../../')
  }, 60_000)

  it('builds each webview’s page at webviewsBase, an address no build changes, its kit left in the version and app.json saying where', async () => {
    const root = anApp()
    const webviewPreviews = { 'story-page': '?feed={studio}/published/samples/{library}/story.json' }
    const options = { id: 'news', entry: './webviews.ts', webviews: { 'story-page': './page' }, webviewsBase: '/news/webviews/', webviewPreviews }
    await build(siteWith(root, options))
    const { version, files, webviews, webviewPreviews: written } = installedAt(root)
    expect([webviews, written]).toEqual([{ 'story-page': '../news/webviews/story-page/' }, webviewPreviews])
    expect(files.filter((file: string) => file.startsWith('webviews/'))).toEqual(['webviews/story-page/kit.json'])
    const page = join(root, 'dist', 'news', 'webviews', 'story-page')
    expect(readFileSync(join(page, 'index.html'), 'utf8')).toContain('<title>A page</title>')
    const script = readFileSync(join(page, 'index.html'), 'utf8').match(/src="\.\/([^"]+\.js)"/)![1]!
    expect(readFileSync(join(page, script), 'utf8')).toContain('../../../curlytail/')
    expect(existsSync(join(root, 'dist', 'curlytail', version, 'webviews', 'story-page', 'index.html'))).toBe(false)
  }, 60_000)

  it('stops the build with why when it names a page for a webview the studio entry hasn’t', async () => {
    const root = anApp()
    await expect(build(siteWith(root, { id: 'news', entry: './studio.ts', webviews: { 'story-page': './page' } }))).rejects.toThrow(
      "The studio entry has no story-page webview for the page curlytail()'s webviews names",
    )
  }, 60_000)

  it('serves each webview’s page in vite dev, at its folder’s address, with what its kit can draw', async () => {
    const root = anApp()
    const ask = await serving(root, { id: 'news', entry: './webviews.ts', webviews: { 'story-page': './page' } })
    await versionOnceBuilt(ask)
    await vi.waitFor(async () => expect((await (await ask('/curlytail/app.json')).json()).files).toContain('webviews/story-page/index.html'), {
      timeout: 30_000,
      interval: 200,
    })
    expect((await (await ask('/curlytail/app.json')).json()).webviews).toEqual({ 'story-page': 'webviews/story-page/' })
    const page = await ask('/curlytail/webviews/story-page/')
    expect([page.headers.get('content-type'), await page.text()]).toEqual(['text/html', expect.stringContaining('<title>A page</title>')])
    expect(Object.keys((await (await ask('/curlytail/webviews/story-page/kit.json')).json()).sources)).toContain('story')
  }, 60_000)

  it('serves each webview’s page at webviewsBase in vite dev, app.json saying where', async () => {
    const root = anApp()
    const ask = await serving(root, { id: 'news', entry: './webviews.ts', webviews: { 'story-page': './page' }, webviewsBase: '/news/webviews/' })
    await versionOnceBuilt(ask)
    await vi.waitFor(async () => expect((await (await ask('/curlytail/app.json')).json()).files).toContain('webviews/story-page/index.html'), {
      timeout: 30_000,
      interval: 200,
    })
    expect((await (await ask('/curlytail/app.json')).json()).webviews).toEqual({ 'story-page': '../news/webviews/story-page/' })
    expect(await (await ask('/news/webviews/story-page/')).text()).toContain('<title>A page</title>')
  }, 60_000)

  it('stops the build with why when the studio entry can’t load', async () => {
    const root = anApp()
    writeFileSync(join(root, 'broken.ts'), "throw new Error('no kit today')\n")
    await expect(build(siteWith(root, { id: 'news', entry: './broken.ts' }))).rejects.toThrow(
      `The studio entry ${join(root, 'broken.ts')} couldn't be loaded: no kit today`,
    )
    writeFileSync(join(root, 'kitless.ts'), 'export default { id: "news" }\n')
    await expect(build(siteWith(root, { id: 'news', entry: './kitless.ts' }))).rejects.toThrow('exports no app with a kit')
  }, 60_000)

  it('names the studio, its label and its page in app.json, and says so when that studio is on this machine', async () => {
    const root = anApp()
    const warnings: string[] = []
    const logger = { ...createLogger('silent'), warn: (line: string) => void warnings.push(line) }
    const options = {
      id: 'news',
      entry: './studio.ts',
      devStudio: 'http://localhost:5197/',
      label: '5.20.0',
      preview: '/news.html?library={library}',
    }
    await build({ ...siteWith(root, options), customLogger: logger, logLevel: 'warn' })
    expect(installedAt(root)).toMatchObject({ studio: 'http://localhost:5197', label: '5.20.0', preview: '/news.html?library={library}' })
    expect(warnings.join('\n')).toContain("/curlytail/app.json names http://localhost:5197, a studio on this machine: readers can't reach it")

    vi.stubEnv('STUDIO', 'https://studio.example.com')
    warnings.length = 0
    await build({ ...siteWith(root, options), customLogger: logger, logLevel: 'warn' })
    vi.unstubAllEnvs()
    expect(installedAt(root).studio).toBe('https://studio.example.com')
    expect(warnings.join('\n')).not.toContain('a studio on this machine')
  }, 120_000)

  it('builds the install when its config was loaded through a Vite runner that’s closed before the build', async () => {
    const root = anApp()
    const module = await importFromSource<{ curlytail: typeof curlytail }>('@curlytail/builds/vite')
    await build({
      ...config(root),
      plugins: [module.curlytail({ id: 'news', entry: './studio.ts' })],
      build: { outDir: 'dist', lib: { entry: './label.ts', formats: ['es'] } },
    })
    expect(installedAt(root).files).toEqual(['studio/index.js', 'studio/kit.json'])
  }, 60_000)

  it('asks the page for each shared module, a name its copy lacks failing where it’s used, in a sentence', async () => {
    const root = anApp()
    writeFileSync(join(root, 'sharing.ts'), SHARING)
    await build(siteWith(root, { id: 'news', entry: './sharing.ts' }))
    const built = join(root, 'dist', 'curlytail', installedAt(root).version, 'studio', 'index.js')
    const entry = readFileSync(built, 'utf8')
    for (const id of ['vue', '@curlytail/core', '@curlytail/core/editing']) expect(entry).toContain(`globalThis.__curlytail.load("${id}")`)
    expect(entry).not.toContain('__v_skip')

    shareModules()
    const sharing = await import(/* @vite-ignore */ pathToFileURL(built).href)
    expect(sharing.kitId()).toBe('news')
    expect(sharing.copied()).toEqual({ count: 1 })
    expect(() => sharing.missing()).toThrow(
      "[curlytail] The page's @curlytail/core/editing has no notInCore: this was built for another version of it.",
    )
  }, 60_000)
})

describe('a build a Curlytail page loads, with sharedFromThePage()', () => {
  it('leaves Vue and Curlytail out, asking the page for each, even where its config reads one from source', async () => {
    const root = anApp()
    writeFileSync(
      join(root, 'extension.ts'),
      SHARING.replace("import { defineStudioEntry } from '@curlytail/builds/entry'\n", '').replace(/export default .*\n/, ''),
    )
    await build({
      ...config(root),
      plugins: [sharedFromThePage()],
      build: { outDir: 'dist', lib: { entry: './extension.ts', formats: ['es'], fileName: () => 'extension.js' } },
    })
    const built = join(root, 'dist', 'extension.js')
    const code = readFileSync(built, 'utf8')
    for (const id of ['vue', '@curlytail/core', '@curlytail/core/editing']) expect(code).toContain(`globalThis.__curlytail.load("${id}")`)
    expect(code).not.toContain('__v_skip')
    shareModules()
    const extension = await import(/* @vite-ignore */ pathToFileURL(built).href)
    expect([extension.kitId(), extension.copied()]).toEqual(['news', { count: 1 }])
  }, 60_000)
})
