import { describe, expect, it, vi } from 'vite-plus/test'
import { createKit, createLibraryLoader } from '@curlytail/core'
import type { LayoutDefinition, Publication } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { servedFiles } from '../fixtures'

const kit = createKit()
const INDEX_URL = 'https://cdn.example.com/lib/index.json'

const layout = (id: string, more: Partial<LayoutDefinition> = {}): LayoutDefinition => ({
  version: 1,
  id,
  sections: [{ slots: [{ id: 'lead' }] }],
  ...more,
})

function loaderOf(layouts: unknown[] | undefined) {
  const { index, files } = createPublication(kit, [])
  const served: Publication['files'] = layouts
    ? { ...files, 'index.json': JSON.stringify({ ...index, layouts: 'layouts.json' }), 'layouts.json': JSON.stringify(layouts) }
    : files
  const { fetch, asked } = servedFiles(served)
  return { asked, library: createLibraryLoader(kit, INDEX_URL, { fetch }) }
}

describe('a library’s layouts', () => {
  it('are read from the file its index names, only once something asks, and once however often', async () => {
    const { library, asked } = loaderOf([layout('front'), layout('section')])
    await library.ready
    expect(asked).toEqual(['index.json'])
    const [first] = await Promise.all([library.loadLayouts(), library.loadLayouts()])
    expect(first.map((each) => each.id)).toEqual(['front', 'section'])
    expect(library.layouts.value).toBe(first)
    expect(asked).toEqual(['index.json', 'layouts.json'])
  })

  it('leave out one from a newer Curlytail, or one that isn’t a layout, or whose sections can’t be read', async () => {
    const { library } = loaderOf([layout('front'), layout('future', { version: 99 }), 'nonsense', layout('holed', { sections: [null as never] })])
    expect((await library.loadLayouts()).map((each) => each.id)).toEqual(['front'])
  })

  it('are the newest index’s, however late an older index’s answer', async () => {
    const { index, files } = createPublication(kit, [])
    const served: Publication['files'] = {
      ...files,
      'index.json': JSON.stringify({ ...index, layouts: 'old.json' }),
      'old.json': JSON.stringify([layout('old')]),
      'new.json': JSON.stringify([layout('new')]),
    }
    let answerOld: () => void = () => {}
    const oldAnswered = new Promise<void>((resolve) => (answerOld = resolve))
    const server = servedFiles(served)
    const fetch = vi.fn(async (url: string) => {
      if (new URL(url).pathname === '/lib/old.json') await oldAnswered
      return server.fetch(url)
    })
    const library = createLibraryLoader(kit, INDEX_URL, { fetch })
    const first = library.loadLayouts()
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2))
    served['index.json'] = JSON.stringify({ ...index, layouts: 'new.json' })
    await library.refresh()
    answerOld()
    await first
    expect(library.layouts.value.map((each) => each.id)).toEqual(['new'])
  })

  it('are none for an index that names none', async () => {
    const { library, asked } = loaderOf(undefined)
    expect(await library.loadLayouts()).toEqual([])
    expect(asked).toEqual(['index.json'])
  })
})
