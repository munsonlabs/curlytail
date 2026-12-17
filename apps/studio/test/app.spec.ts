import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { builtInApp } from '../src/install/builtInApp'
import { studioModules } from '../src/modules'
import { serverModules } from '../functions/[[path]]'
import { ADDRESS, appJson, entry } from './fixtures/app'

const entries = vi.hoisted(() => new Map<string, unknown>())
vi.mock('../src/install/importEntry', () => ({
  importEntry: vi.fn(async (url: string) => {
    if (!entries.has(url)) throw new TypeError(`Failed to fetch dynamically imported module: ${url}`)
    return { default: entries.get(url) }
  }),
}))

function installedAt(address: string, json: unknown) {
  vi.stubGlobal('fetch', async (url: string) => (url === `${address}/app.json` ? Response.json(json) : new Response('', { status: 404 })))
}

afterEach(() => {
  entries.clear()
  vi.unstubAllGlobals()
})

describe('the studio as it’s deployed', () => {
  it('edits every library with the app installed at its address, loaded from that app’s own build', async () => {
    installedAt(ADDRESS, appJson)
    entries.set(`${ADDRESS}/studio/index.js`, entry)
    const app = await builtInApp(ADDRESS)!()
    expect([app.id, app.name, app.kit, app.widgets.map((widget) => widget.id)]).toEqual(['sample', 'Sample', entry.kit, ['quote', 'sample']])
  })

  it('says why an app couldn’t be loaded, in a sentence the studio shows', async () => {
    installedAt(ADDRESS, { ...appJson, files: [] })
    await expect(builtInApp(ADDRESS)!()).rejects.toThrow(`${ADDRESS}/app.json names no studio/index.js`)
  })

  it('has none built in without an address', () => {
    expect(builtInApp(undefined)).toBeUndefined()
    expect(builtInApp('')).toBeUndefined()
  })

  it('lists the modules its pages and its server have: the inspector and layouts the pages’ alone, builds the server’s until its pages have it', () => {
    expect([studioModules.map((module) => module.name), serverModules.map((module) => module.name)]).toEqual([['inspector', 'layouts'], ['builds']])
  })
})
