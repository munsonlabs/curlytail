import { vi } from 'vite-plus/test'
import { createLibraryLoader } from '@curlytail/core'
import type { Definition, Kit, Publication } from '@curlytail/core'

export const productCard: Definition = {
  version: 2,
  id: 'product-card',
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '12px' },
    children: [
      { id: 'photo', type: 'Image', props: { src: 'https://example.com/kettle.jpg', alt: 'A copper kettle', ratio: '1/1' } },
      { id: 'name', type: 'Text', props: { text: 'Copper kettle', variant: 'title' } },
      {
        id: 'footer',
        type: 'Stack',
        props: { direction: 'row', justify: 'space-between' },
        children: [
          { id: 'price', type: 'Text', props: { text: '£24' } },
          { id: 'buy', type: 'Button', props: { label: 'Add to basket' } },
        ],
      },
    ],
  },
}

// A publication whose index names no bundle, as a large library's is read: each widget from its own file.
export function withoutBundle({ index, files }: Publication): Publication {
  const { bundle: _bundle, ...unbundled } = index
  return { index: unbundled, files: { ...files, 'index.json': JSON.stringify(unbundled) } }
}

// A made-up server holding a publication's files under `prefix`, saying what it was asked for.
export function servedFiles(files: Publication['files'], { prefix = '/lib/' } = {}) {
  const asked: string[] = []
  const fetch = vi.fn(async (url: string) => {
    const name = new URL(url).pathname.slice(prefix.length)
    asked.push(name)
    const text = files[name]
    return { ok: text !== undefined, status: text === undefined ? 404 : 200, json: async () => JSON.parse(text!) }
  })
  return { fetch, asked }
}

// A publication's files, served at a made-up address and loaded as an app loads them, every widget asked for.
export async function loadPublished(kit: Kit, { index, files }: Publication) {
  const { fetch } = servedFiles(files, { prefix: '/' })
  const library = createLibraryLoader(kit, 'https://cdn.example.com/index.json', { fetch })
  await Promise.all(index.widgets.map((entry) => library.load(entry.id)))
  return { widgets: library.definitions.value, skipped: library.skipped.value }
}
