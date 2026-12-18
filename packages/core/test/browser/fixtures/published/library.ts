import { vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'

// A studio publishing the `shop` library, and an app's stylesheet: what an element fetches.
export const PUBLISHED = 'https://studio.example.com/published'

export const indexFor = ({ library, channel }: { library: string; channel: string }): string =>
  `${PUBLISHED}/${library}/${channel === 'live' ? 'index' : `index.${channel}`}.json`

export const shop = { open: vi.fn() }

export const kit = createKit({
  sources: [
    { id: 'product', fields: { title: { type: 'string' }, photo: { type: 'string' } }, setup: ({ data }) => data },
    { id: 'shop', fields: { open: { type: 'action' } }, setup: () => shop },
  ],
})

export const productCard: Definition = {
  version: 2,
  id: 'product-card',
  match: [{ path: 'kind', op: 'equals', value: 'product' }],
  root: {
    id: 'card',
    type: 'Stack',
    on: { click: 'shop.open' },
    children: [
      { id: 'title', type: 'Text', bind: { text: 'product.title' } },
      { id: 'photo', type: 'Image', bind: { src: 'product.photo' } },
    ],
  },
}

// A widget built on one of the library's components, as most of a real library's are.
export const priceTag: Definition = {
  version: 2,
  kind: 'component',
  id: 'price-tag',
  props: { label: { type: 'string', default: '' } },
  root: { id: 'label', type: 'Text', bind: { text: 'props.label' } },
}
export const dealCard: Definition = {
  version: 2,
  id: 'deal-card',
  match: [{ path: 'kind', op: 'equals', value: 'deal' }],
  root: { id: 'tag', type: 'price-tag', bind: { label: 'product.title' } },
}

// The element reads a stylesheet by its address, as a page would; a blob of it stands in for the app's.
export const STYLESHEET = URL.createObjectURL(new Blob(['.w-root { color: rgb(4, 5, 6) } p { margin: 0 }'], { type: 'text/css' }))

export function serve({ layouts }: { layouts?: LayoutDefinition[] } = {}): { asked: string[] } {
  const { index, files } = createPublication(kit, [productCard, priceTag, dealCard])
  const published: Record<string, string> = layouts
    ? { ...files, 'index.json': JSON.stringify({ ...index, layouts: 'layouts.json' }), 'layouts.json': JSON.stringify(layouts) }
    : files
  const asked: string[] = []
  vi.stubGlobal('fetch', async (url: string | URL) => {
    const address = String(url)
    asked.push(address)
    const path = address.startsWith(`${PUBLISHED}/shop/`) ? address.slice(`${PUBLISHED}/shop/`.length) : undefined
    return path && path in published
      ? new Response(published[path], { headers: { 'content-type': 'application/json' } })
      : new Response('', { status: 404 })
  })
  return { asked }
}

export function inPage<Element extends HTMLElement>(html: string, width?: string): Element {
  const holder = document.createElement('div')
  if (width) holder.style.width = width
  holder.innerHTML = html
  document.body.append(holder)
  return holder.firstElementChild as Element
}
