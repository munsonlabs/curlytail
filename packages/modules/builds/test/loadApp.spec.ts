import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import builds, { type BuildsAppService, builtInApp } from '@curlytail/builds/studio'
import type { Host } from '@curlytail/editor/host'
import { ADDRESS, appJson, entry } from './fixtures/installed/app'

const entries = vi.hoisted(() => new Map<string, unknown>())
vi.mock('../src/studio/importEntry', () => ({
  importEntry: vi.fn(async (url: string) => {
    if (!entries.has(url)) throw new TypeError(`Failed to fetch dynamically imported module: ${url}`)
    return { default: entries.get(url) }
  }),
}))

function installedAt(address: string, json: unknown) {
  const asked = vi.fn(async (url: string) => (url === `${address}/app.json` ? Response.json(json) : new Response('', { status: 404 })))
  vi.stubGlobal('fetch', asked)
  return asked
}

afterEach(() => {
  entries.clear()
  vi.unstubAllGlobals()
})

describe('an app, loaded from where it’s installed', () => {
  it('is its own build’s studio entry, its files from its base, with its app.json’s id, name and version', async () => {
    const at = `${ADDRESS}/first`
    installedAt(at, {
      ...appJson,
      base: 'a1b2c3d4e5f6/',
      label: '5.20.0',
      webviews: { 'story-page': '../pages/story/', other: '../pages/other/' },
      webviewPreviews: { other: '?feed={studio}/other.json' },
      preview: '/front.html?library={library}&from={studio}',
    })
    entries.set(`${at}/a1b2c3d4e5f6/studio/index.js`, { ...entry, inspector: { fieldHints: {} } })
    const app = await builtInApp(at)!()
    expect(app).toMatchObject({ id: 'sample', name: 'Sample', address: at, version: 'a1b2c3d4e5f6', label: '5.20.0', kit: entry.kit })
    expect(app).toMatchObject({
      webviewPages: {
        'story-page': new URL('../pages/story/', `${at}/`).href,
        other: `${new URL('../pages/other/', `${at}/`).href}?feed={studio}/other.json`,
      },
    })
    expect(app.preview).toBe(`${new URL(at).origin}/front.html?library={library}&from={studio}`)
    expect([app.widgets?.map((widget) => widget.id), (app as { inspector?: unknown }).inspector]).toEqual([['quote', 'sample'], { fieldHints: {} }])
  })

  it('is loaded once an address, however often it’s asked for', async () => {
    const at = `${ADDRESS}/once`
    const asked = installedAt(at, appJson)
    entries.set(`${at}/studio/index.js`, entry)
    const [one, other] = await Promise.all([builtInApp(at)!(), builtInApp(at)!()])
    expect([one, asked.mock.calls.length]).toEqual([other, 1])
  })

  it('says why it couldn’t be loaded, in a sentence the studio shows', async () => {
    installedAt(`${ADDRESS}/none`, { ...appJson, files: [] })
    await expect(builtInApp(`${ADDRESS}/none`)!()).rejects.toThrow(`${ADDRESS}/none/app.json names no studio/index.js`)
    installedAt(`${ADDRESS}/broken`, appJson)
    await expect(builtInApp(`${ADDRESS}/broken`)!()).rejects.toThrow(`${ADDRESS}/broken/studio/index.js didn't load: Failed to fetch`)
  })

  it('is none built in without an address', () => {
    expect(builtInApp(undefined)).toBeUndefined()
    expect(builtInApp('')).toBeUndefined()
  })
})

describe('another of a library’s apps', () => {
  it('is read for the pages its install opens alone, once, nothing while it’s read', async () => {
    const production = `${ADDRESS}/production`
    const asked = installedAt(production, { ...appJson, preview: '/?library={library}', webviews: { 'story-page': 'webviews/story-page/' } })
    const apps = {
      news: {
        apps: [
          { name: 'Staging', address: `${ADDRESS}/staging` },
          { name: 'Production', address: production },
        ],
        edit: 'Staging',
      },
    }
    const host = { client: { requests: { api: async () => ({ apps }) } } } as unknown as Host
    const service = builds.provides!(host).app as BuildsAppService
    await service.load()
    expect(service.pagesOf('news', 'Production')).toBeNull()
    await vi.waitFor(() =>
      expect(service.pagesOf('news', 'Production')).toEqual({
        preview: `${new URL(ADDRESS).origin}/?library={library}`,
        webviewPages: { 'story-page': `${production}/webviews/story-page/` },
      }),
    )
    expect([service.pagesOf('news.story-page', 'Production')?.preview, service.pagesOf('news', 'Elsewhere')]).toEqual([
      `${new URL(ADDRESS).origin}/?library={library}`,
      null,
    ])
    expect(asked).toHaveBeenCalledOnce()
  })
})
