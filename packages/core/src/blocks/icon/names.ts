import type { Kit } from '../../types'
import { CDN, PINNED } from './sets'

interface NamesList {
  url: string
  names: (json: any) => string[]
}

const LISTS: Record<string, NamesList> = {
  // { "a-arrow-down": ["letter", …], … }
  lucide: { url: `${CDN}/${PINNED.lucide}/tags.json`, names: (json) => Object.keys(json) },
  // { "a-b-2": { name, styles: { outline, filled } }, … }: only the outline ones are drawn.
  tabler: {
    url: `${CDN}/${PINNED.tabler}/icons.json`,
    names: (json) =>
      Object.values<{ name: string; styles?: { outline?: unknown } }>(json).flatMap((icon) => (icon.styles?.outline ? [icon.name] : [])),
  },
  // Phosphor publishes no list as JSON, so its regular weight's files are its names.
  phosphor: {
    url: `https://data.jsdelivr.com/v1/packages/npm/${PINNED.phosphor}?structure=flat`,
    names: (json) => json.files.flatMap((file: { name: string }) => /^\/assets\/regular\/(.+)\.svg$/.exec(file.name)?.[1] ?? []),
  },
}

const fetched = new Map<string, Promise<string[]>>()

// Every name one of Curlytail's sets draws, fetched once; undefined for a set with no list (the kit's own, an address).
// Rejects when the list can't load, and tries again the next time.
export function iconNames(base: string | undefined, kit: Kit, fetchFile: typeof fetch = globalThis.fetch): Promise<string[]> | undefined {
  const list = base && !kit.iconSets?.[base] ? LISTS[base] : undefined
  if (!list) return undefined
  if (!fetched.has(list.url)) {
    const loading = fetchFile(list.url)
      .then((response) => {
        if (!response.ok) throw new Error(`The ${base} icons' list answered ${response.status}`)
        return response.json()
      })
      .then(list.names)
    loading.catch(() => fetched.delete(list.url))
    fetched.set(list.url, loading)
  }
  return fetched.get(list.url)
}
