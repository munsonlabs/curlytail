import { createLibraryLoader } from '../library/loader'
import type { ElementOptions, Kit, LibraryLoader } from '../types'

// By kit, then by index: every element drawing from one library and channel, of either kind, reads its index and each
// widget once.
const loaders = new WeakMap<Kit, Map<string, LibraryLoader>>()

export function loaderFor({ kit, indexFor }: ElementOptions, library: string, channel: string): LibraryLoader {
  const url = indexFor({ library, channel })
  const forKit = loaders.get(kit) ?? new Map<string, LibraryLoader>()
  loaders.set(kit, forKit)
  const loader = forKit.get(url) ?? createLibraryLoader(kit, url)
  forKit.set(url, loader)
  return loader
}

export function checkElementOptions(what: string, options: Partial<ElementOptions> | undefined): void {
  if (!options?.kit?.blocks) throw new Error(`[curlytail] ${what} needs a kit`)
  if (typeof options.indexFor !== 'function') throw new Error(`[curlytail] ${what} needs indexFor: where a library’s channel index is`)
  if (typeof options.stylesheet !== 'string') throw new Error(`[curlytail] ${what} needs stylesheet: the address of the styles it draws with`)
}
