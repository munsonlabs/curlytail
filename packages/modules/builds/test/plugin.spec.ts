// @vitest-environment node
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build, createServer, runnerImport } from 'vite'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { curlytail } from '@curlytail/builds/vite'
import { shareModules } from '@curlytail/core/shared'
import { packagesFromSource } from '../../../vite.source.ts'

const FIXTURE = fileURLToPath(new URL('./fixtures/app/', import.meta.url))
// Inside the repo, as an app's folder is, so its packages resolve as they would for it.
const APPS = fileURLToPath(new URL('./.apps/', import.meta.url))

const closing: (() => Promise<unknown>)[] = []
afterEach(async () => {
  while (closing.length) await closing.pop()!()
})

function anApp() {
  mkdirSync(APPS, { recursive: true })
  const root = mkdtempSync(join(APPS, 'app-'))
  cpSync(FIXTURE, root, { recursive: true })
  closing.push(async () => rmSync(APPS, { recursive: true, force: true }))
  return root
}

const config = (root: string) => ({ root, configFile: false as const, logLevel: 'silent' as const, resolve: { alias: packagesFromSource } })

const SHARING = `import { createKit } from '@curlytail/core'
import { clone } from '@curlytail/core/editing'
import { notInVue, ref } from 'vue'
export const kitId = () => createKit({ id: 'news' }).id
export const copied = () => clone({ count: ref(1).value })
export const missing = () => notInVue()
`

async function serving(root: string) {
  const server = await createServer({ ...config(root), plugins: [curlytail({ id: 'news', entry: './studio.ts' })], server: { port: 0 } })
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
    expect(() => curlytail({ id: 'news', entry: './studio.ts', at: 'curlytail' })).toThrow(
      "at is the path it's installed at, from the site's root (/curlytail/).",
    )
    expect(() => curlytail({ id: 'news', entry: './studio.ts', preview: 'news.html' })).toThrow('preview is the page that shows a library')
  })

  it('serves the install in vite dev, to any origin, its version changing as the app does', async () => {
    const root = anApp()
    const ask = await serving(root)
    const first = await versionOnceBuilt(ask)
    const answer = await ask('/curlytail/app.json')
    expect(answer.headers.get('access-control-allow-origin')).toBe('*')
    expect(await answer.json()).toMatchObject({ format: 1, id: 'news', name: 'news', files: ['studio/index.js'] })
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

  it('writes the install into the site in vite build, Vue and Curlytail left for the studio’s page', async () => {
    const root = anApp()
    await build({
      ...config(root),
      plugins: [curlytail({ id: 'news', entry: './studio.ts', at: '/widgets/' })],
      build: { outDir: 'dist', lib: { entry: './label.ts', formats: ['es'] } },
    })
    const appJson = JSON.parse(readFileSync(join(root, 'dist', 'widgets', 'app.json'), 'utf8'))
    expect(appJson).toEqual({ format: 1, id: 'news', name: 'news', version: expect.stringMatching(/^[0-9a-f]{12}$/), files: ['studio/index.js'] })
    const entry = readFileSync(join(root, 'dist', 'widgets', 'studio', 'index.js'), 'utf8')
    expect(entry).toContain('globalThis.__curlytail.load("@curlytail/core")')
    expect(entry).not.toContain('createKit(')
  }, 60_000)

  it('builds the install when its config was loaded through a Vite runner that’s closed before the build', async () => {
    const root = anApp()
    const { module } = await runnerImport<{ curlytail: typeof curlytail }>('@curlytail/builds/vite', config(root))
    await build({
      ...config(root),
      plugins: [module.curlytail({ id: 'news', entry: './studio.ts' })],
      build: { outDir: 'dist', lib: { entry: './label.ts', formats: ['es'] } },
    })
    expect(JSON.parse(readFileSync(join(root, 'dist', 'curlytail', 'app.json'), 'utf8')).files).toEqual(['studio/index.js'])
  }, 60_000)

  it('asks the page for each shared module, a name its copy lacks failing where it’s used, in a sentence', async () => {
    const root = anApp()
    writeFileSync(join(root, 'sharing.ts'), SHARING)
    await build({
      ...config(root),
      plugins: [curlytail({ id: 'news', entry: './sharing.ts' })],
      build: { outDir: 'dist', lib: { entry: './label.ts', formats: ['es'] } },
    })
    const built = join(root, 'dist', 'curlytail', 'studio', 'index.js')
    const entry = readFileSync(built, 'utf8')
    for (const id of ['vue', '@curlytail/core', '@curlytail/core/editing']) expect(entry).toContain(`globalThis.__curlytail.load("${id}")`)
    expect(entry).not.toContain('__v_skip')

    shareModules()
    const sharing = await import(/* @vite-ignore */ pathToFileURL(built).href)
    expect(sharing.kitId()).toBe('news')
    expect(sharing.copied()).toEqual({ count: 1 })
    expect(() => sharing.missing()).toThrow("[curlytail] The page's vue has no notInVue: this was built for another version of it.")
  }, 60_000)
})
