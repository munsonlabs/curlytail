import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { createKit, createLibraryLoader, Widget } from '@curlytail/core'
import type { Definition, IndexCache, Publication } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { servedFiles, withoutBundle } from '../fixtures'

const checker = vi.hoisted(() => ({ calls: 0 }))
vi.mock('../../src/definitions/validate', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/definitions/validate')>()
  return { ...real, validateDefinition: (...args: Parameters<typeof real.validateDefinition>) => (checker.calls++, real.validateDefinition(...args)) }
})

const kit = createKit({ id: 'shop' })
const card = (title: string): Definition => ({ version: 2, id: 'card', root: { id: 'title', type: 'Text', props: { text: title } } })
const INDEX_URL = 'https://cdn.example.com/lib/index.json'

const badge: Definition = {
  version: 2,
  kind: 'component',
  id: 'badge',
  props: { text: { type: 'string', default: '' } },
  root: {
    id: 'frame',
    type: 'Box',
    children: [
      { id: 'words', type: 'Text', bind: { text: 'props.text' } },
      { id: 'more', type: 'Slot' },
    ],
  },
}
const badged: Definition = {
  version: 2,
  id: 'badged',
  root: { id: 'use', type: 'badge', props: { text: 'New' }, children: [{ id: 'inside', type: 'Text', props: { text: 'In the slot' } }] },
}
const broken: Definition = { version: 2, id: 'broken', root: { id: 'x', type: 'Hologram' } }

function storeOf(): IndexCache & { saved: Map<string, string> } {
  const saved = new Map<string, string>()
  return { saved, getItem: (key) => saved.get(key) ?? null, setItem: (key, text) => void saved.set(key, text) }
}

// A server whose index answers only once `answer` is called, as on a slow network; every other file at once.
function serverOf(files: Publication['files'], { slowIndex = false } = {}) {
  let answer: () => void = () => {}
  const indexAnswered = new Promise<void>((resolve) => (answer = resolve))
  const served = servedFiles(files)
  const fetch = vi.fn(async (url: string) => {
    if (slowIndex && new URL(url).pathname === '/lib/index.json') await indexAnswered
    return served.fetch(url)
  })
  return { fetch, answer, files }
}

const firstVisit = async (cache: IndexCache, files: Publication['files']) => {
  const library = createLibraryLoader(kit, INDEX_URL, { fetch: serverOf(files).fetch, cache })
  await library.ready
}

const textOf = (definitions: readonly Definition[]) => definitions.map((definition) => definition.root.props?.text)

describe('a library loader’s heights', () => {
  it('keeps each widget’s height for each width it’s drawn at, to the nearest 50px, for the next visit too', async () => {
    const cache = storeOf()
    const files = createPublication(kit, [card('Old')]).files
    const first = createLibraryLoader(kit, INDEX_URL, { fetch: serverOf(files).fetch, cache })
    first.kit.value.library!.drew!('card', 362, 180.4)
    first.kit.value.library!.drew!('card', 0, 99)
    expect([first.heightFor('card', 370), first.heightFor('card', 300), first.heightFor('offer', 362)]).toEqual([180, undefined, undefined])
    await vi.waitFor(() => expect(cache.saved.has(`curlytail-heights:${INDEX_URL}`)).toBe(true))
    const next = createLibraryLoader(kit, INDEX_URL, { fetch: serverOf(files).fetch, cache })
    expect(next.heightFor('card', 340)).toBe(180)
  })

  it('keeps them for the visit alone when the store refuses them', () => {
    const refusing: IndexCache = {
      getItem: () => {
        throw new Error('refused')
      },
      setItem: () => {
        throw new Error('refused')
      },
    }
    const library = createLibraryLoader(kit, INDEX_URL, { fetch: serverOf(createPublication(kit, []).files).fetch, cache: refusing })
    library.kit.value.library!.drew!('card', 400, 120)
    expect(library.heightFor('card', 400)).toBe(120)
  })
})

describe('a library loader with a cache', () => {
  it('draws a second visit from the last index before the server answers, then takes the newer one', async () => {
    const cache = storeOf()
    await firstVisit(cache, createPublication(kit, [card('Old')]).files)
    const newer = createPublication(kit, [card('New')])
    const server = serverOf({ ...createPublication(kit, [card('Old')]).files, ...newer.files }, { slowIndex: true })
    const library = createLibraryLoader(kit, INDEX_URL, { fetch: server.fetch, cache })
    await library.load('card')
    expect(textOf(library.definitions.value)).toEqual(['Old'])
    server.answer()
    await flushPromises()
    expect(textOf(library.definitions.value)).toEqual(['New'])
    expect(JSON.parse(cache.saved.get(`curlytail-index:${INDEX_URL}`)!).index).toEqual(newer.index)
  })

  it('asks the server first when the kept index is a day old', async () => {
    const cache = storeOf()
    await firstVisit(cache, createPublication(kit, [card('Old')]).files)
    const key = `curlytail-index:${INDEX_URL}`
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000
    cache.saved.set(key, JSON.stringify({ ...JSON.parse(cache.saved.get(key)!), savedAt: dayAgo }))
    const server = serverOf(createPublication(kit, [card('New')]).files, { slowIndex: true })
    const library = createLibraryLoader(kit, INDEX_URL, { fetch: server.fetch, cache })
    const drawn = library.load('card')
    server.answer()
    expect(textOf([(await drawn)!])).toEqual(['New'])
  })

  it('still draws when the cache throws as it’s read or written', async () => {
    const refusing: IndexCache = {
      getItem: () => {
        throw new Error('Denied')
      },
      setItem: () => {
        throw new Error('Full')
      },
    }
    const library = createLibraryLoader(kit, INDEX_URL, { fetch: serverOf(createPublication(kit, [card('Hi')]).files).fetch, cache: refusing })
    expect(textOf([(await library.load('card'))!])).toEqual(['Hi'])
    expect(library.error.value).toBeUndefined()
  })

  it('never draws an index from a newer Curlytail, keeps drawing the last one, and says why', async () => {
    const cache = storeOf()
    const old = createPublication(kit, [card('Old')])
    await firstVisit(cache, old.files)
    const newer = { ...old.files, 'index.json': JSON.stringify({ ...old.index, version: 99 }) }
    const library = createLibraryLoader(kit, INDEX_URL, { fetch: serverOf(newer).fetch, cache })
    await library.load('card')
    await flushPromises()
    expect(textOf(library.definitions.value)).toEqual(['Old'])
    expect(library.error.value?.message).toBe('Index version 99 is newer than this version of Curlytail understands (1)')
  })
})

describe('refreshing a library', () => {
  it('reads the index again and takes it when it’s changed, the widgets drawn loaded before it does', async () => {
    const server = serverOf(createPublication(kit, [card('Old')]).files)
    const library = createLibraryLoader(kit, INDEX_URL, { fetch: server.fetch })
    await library.load('card')
    expect(await library.refresh()).toBe(false)
    Object.assign(server.files, createPublication(kit, [card('New')]).files)
    const refreshed = library.refresh()
    expect(textOf(library.definitions.value)).toEqual(['Old'])
    expect(await refreshed).toBe(true)
    expect(textOf(library.definitions.value)).toEqual(['New'])
  })
})

describe('an index stamped with the kit it was checked against', () => {
  it('draws its widgets without checking them again for that very kit, and checks them for any other', async () => {
    const { index, files } = createPublication(kit, [card('Hi')])
    expect(index.checked).toEqual(expect.any(String))
    checker.calls = 0
    const same = createLibraryLoader(kit, INDEX_URL, { fetch: serverOf(files).fetch })
    expect(textOf([(await same.load('card'))!])).toEqual(['Hi'])
    expect(checker.calls).toBe(0)
    const other = createLibraryLoader(createKit({ id: 'other' }), INDEX_URL, { fetch: serverOf(files).fetch })
    expect(textOf([(await other.load('card'))!])).toEqual(['Hi'])
    expect(checker.calls).toBe(1)
  })

  it('is stamped when a widget uses one of the library’s own components, which it draws with', async () => {
    const { index, files } = createPublication(kit, [badged, badge])
    expect(index.checked).toEqual(expect.any(String))
    checker.calls = 0
    const server = serverOf(files)
    const library = createLibraryLoader(kit, INDEX_URL, { fetch: server.fetch })
    expect((await library.load('badged'))?.id).toBe('badged')
    expect(checker.calls).toBe(0)
    expect(server.fetch).toHaveBeenCalledTimes(2)
  })

  it('isn’t stamped when a widget doesn’t pass', () => {
    expect(createPublication(kit, [card('Hi'), broken]).index.checked).toBeUndefined()
  })
})

describe('an index that isn’t stamped', () => {
  it('checks each widget with the library’s own components, so only one wrong of its own is skipped, and said', async () => {
    const { index, files } = createPublication(kit, [badged, broken, badge])
    expect(index.checked).toBeUndefined()
    const library = createLibraryLoader(kit, INDEX_URL, { fetch: serverOf(files).fetch })
    const [drawn, component, left] = await Promise.all([library.load('badged'), library.load('badge'), library.load('broken')])
    expect([drawn?.id, component?.id, left]).toEqual(['badged', 'badge', undefined])
    expect(library.skipped.value).toEqual([{ id: 'broken', problems: [expect.objectContaining({ nodeId: 'x' })] }])
    const widget = mount(Widget, { props: { kit: library.kit.value, definition: drawn, definitions: library.definitions.value } })
    expect(widget.get('[data-nested-node-id="words"]').text()).toBe('New')
    expect(widget.get('[data-node-id="inside"]').text()).toBe('In the slot')
  })

  it('reads each component’s file once, though it’s read to check with and loaded as a widget too, and no other widget’s to check with', async () => {
    const server = serverOf(withoutBundle(createPublication(kit, [badged, broken, badge])).files)
    const library = createLibraryLoader(kit, INDEX_URL, { fetch: server.fetch })
    await Promise.all([library.load('badged'), library.load('badge')])
    expect(server.fetch.mock.calls.map(([url]) => new URL(url).pathname.replace(/^\/lib\//, '').split('.')[0])).toEqual([
      'index',
      'widgets/badge',
      'widgets/badged',
    ])
  })
})
