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

// A publication's files, served at a made-up address and loaded as an app loads them, every widget asked for.
export async function loadPublished(kit: Kit, { index, files }: Publication) {
  const fetch: FetchFile = async (url) => {
    const text = files[url.pathname.slice(1)]
    return { ok: text !== undefined, status: text === undefined ? 404 : 200, json: async () => JSON.parse(text!) }
  }
  const library = createLibraryLoader(kit, 'https://cdn.example.com/index.json', { fetch })
  await Promise.all(index.widgets.map((entry) => library.load(entry.id)))
  return { widgets: library.definitions.value, skipped: library.skipped.value }
}
