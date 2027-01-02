import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { createKit } from '@curlytail/core'
import { kitManifest, withModules } from '@curlytail/core/editing'
import { buildProblems } from '@curlytail/core/definitions'
import { unzipExtension } from '@curlytail/sdk/extensions'
import { addedBlocks, useLibraryExtensions } from '../../src/studio/libraryExtensions'
import { followDevLinks } from '../../src/studio/followDevLinks'
import { EXAMPLE_FILES } from '../../src/studio/extensionExample'
import { contentsOf, sourceOf, totalOf } from '../../src/studio/extensionCard'
import { zipExtension } from '@curlytail/sdk/extensions'
import type { KeptExtension, LibraryExtension } from '../../src/types/index'
import type { Sent } from '../../src/upload'

afterEach(() => vi.useRealTimers())

const Chart = defineComponent({ setup: () => () => h('figure') })
const chartBlock = { type: 'AcmeChart', container: false, props: { values: { type: 'string' as const, default: '' } }, component: Chart }
const kit = createKit({ id: 'news' })
const chart: KeptExtension = { name: 'chart', id: 'chart.4f2a91c0d3aa', entry: 'chart.js', styles: [], files: 1, size: 2900 }
const DEV = 'http://localhost:5211/src/index.ts'

function clientWith(list: LibraryExtension[]) {
  let kept = list
  return {
    extensions: vi.fn(async () => kept),
    addExtension: vi.fn(async (_library: string, sent: Sent) => {
      const gone: KeptExtension = { ...chart, name: 'gone', id: 'gone.0123456789ab', ...('url' in sent && { from: sent.url }) }
      return (kept = [...kept, gone])
    }),
    removeExtension: vi.fn(async (_library: string, id: string) => (kept = kept.filter((entry) => entry.id !== id))),
    saveExtensionBlocks: vi.fn(async () => kept),
    set: (next: LibraryExtension[]) => (kept = next),
  }
}

const loads = vi.fn(async (url: string) => (url.includes('/chart.') ? { blocks: [chartBlock] } : Promise.reject(new Error('It answered 404'))))

describe('a library’s extensions in the studio', () => {
  it('are its kept copies, loaded from where it publishes, added to its kit, and kept as they’re added and taken off', async () => {
    const client = clientWith([chart])
    const own = useLibraryExtensions({ client, library: 'news', kit, server: 'https://studio.example.com/', load: loads })
    expect(own.kit.value).toBe(kit)
    await own.read()
    expect(own.kit.value.blocks.AcmeChart?.component).toBe(Chart)
    expect(own.extensions.value[0]).toMatchObject({
      url: 'https://studio.example.com/published/news/extensions/chart.4f2a91c0d3aa/',
      added: ['AcmeChart'],
    })
    expect(client.saveExtensionBlocks).toHaveBeenCalledWith('news', chart.id, { AcmeChart: expect.objectContaining({ container: false }) })

    expect(await own.add({ url: 'https://blocks.example.com/gone.zip' })).toMatchObject({ name: 'gone', failed: 'It answered 404' })
    await own.remove(chart.id)
    expect(own.extensions.value.map((entry) => entry.name)).toEqual(['gone'])
    expect(own.kit.value.blocks.AcmeChart).toBeUndefined()
  })

  it('load again only when the list has changed elsewhere', async () => {
    const client = clientWith([])
    const own = useLibraryExtensions({ client, library: 'news', kit, server: 'https://studio.example.com', load: loads })
    await own.read()
    await own.refresh()
    expect(loads).not.toHaveBeenCalled()
    client.set([chart])
    await own.refresh()
    expect(own.kit.value.blocks.AcmeChart).toBeDefined()
  })

  it('load a dev link as it is, after the kept copies, and again under a new address once it’s rebuilt', async () => {
    const loadModule = vi.fn(async (_url: string) => ({ blocks: [chartBlock] }))
    const own = useLibraryExtensions({
      client: clientWith([{ name: 'chart', id: 'dev-chart', dev: DEV }]),
      library: 'news',
      kit,
      server: '',
      loadModule,
    })
    await own.read()
    expect(own.extensions.value[0]).toMatchObject({ url: DEV, added: ['AcmeChart'] })
    await own.reloadDevLinks()
    expect(loadModule.mock.lastCall?.[0]).toMatch(/^http:\/\/localhost:5211\/src\/index\.ts\?t=\d+$/)
    expect(own.extensions.value[0]?.added).toEqual(['AcmeChart'])
  })

  it('count as the app’s own when a release is checked against a build: they go out with it', async () => {
    const own = useLibraryExtensions({ client: clientWith([chart]), library: 'news', kit, server: 'https://studio.example.com', load: loads })
    await own.read()
    const chartCard = { version: 2, id: 'chart-card', root: { id: 'chart', type: 'AcmeChart', props: { values: '1, 2' } } }
    const manifest = kitManifest(kit)
    expect(buildProblems([{ name: 'App 1', manifest }], [chartCard]).length).toBeGreaterThan(0)
    const added = addedBlocks(own.kit.value, [{ url: '', blocks: ['AcmeChart'] }])
    expect(buildProblems([{ name: 'App 1', manifest: { ...manifest, blocks: { ...manifest.blocks, ...added } } }], [chartCard])).toEqual([])
  })
})

describe('a dev link, followed', () => {
  it('loads again once its dev server has another build of it, and not before', async () => {
    vi.useFakeTimers()
    let build = 'one'
    const rebuilt = vi.fn(async () => {})
    const stop = followDevLinks({ links: () => [DEV], rebuilt, read: async () => build, every: 100 })
    await vi.advanceTimersByTimeAsync(250)
    expect(rebuilt).not.toHaveBeenCalled()
    build = 'two'
    await vi.advanceTimersByTimeAsync(100)
    expect(rebuilt).toHaveBeenCalledOnce()
    stop()
  })
})

describe('an extension’s card', () => {
  it('says what’s in it and where it came from in a few words, and what readers download for them all', () => {
    expect(contentsOf({ ...chart, files: 3, styles: ['chart.css'] })).toBe('3 files, 1 stylesheet, 2.8 KB')
    expect(sourceOf({ ...chart, from: 'https://blocks.example.com/chart.zip', addedBy: 'sam@example.com' })).toBe(
      'From blocks.example.com by sam@example.com',
    )
    const link = { name: 'chart', id: 'dev-chart', dev: DEV }
    expect([contentsOf(link), sourceOf(link)]).toEqual(['Not kept: publish once it’s a zip', 'Dev link to localhost:5211'])
    expect(totalOf([chart, { ...chart, size: 100 }, link])).toBe(3000)
  })

  it('offers an example to start from, a zip the page takes as it is', () => {
    const found = unzipExtension(zipExtension(EXAMPLE_FILES))
    expect(found.bundle?.manifest).toEqual({ entry: 'index.js', styles: [] })
    expect(Object.keys(found.bundle?.files ?? {})).toEqual(['index.js'])
  })

  it('offers an example whose block joins a kit as it is', async () => {
    const module = await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(EXAMPLE_FILES['index.js'])}`)
    expect(await withModules(kit, ['example'], async () => module)).toMatchObject({ added: [{ blocks: ['AcmeSparkline'] }], failed: [] })
  })
})
