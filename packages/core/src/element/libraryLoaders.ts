import { createLibraryLoader } from '../library/loader'
import { pageStorage } from '../library/pageStorage'
import type { ElementOptions, Kit, LibraryLoader } from '../types'

// By kit, then by index: every element drawing from one library and channel, of either kind, reads its index and each
// widget once.
const loaders = new WeakMap<Kit, Map<string, LibraryLoader>>()

export function loaderFor({ kit, indexFor }: ElementOptions, library: string, channel: string): LibraryLoader {
  const url = indexFor({ library, channel })
  const forKit = loaders.get(kit) ?? new Map<string, LibraryLoader>()
  loaders.set(kit, forKit)
  const loader = forKit.get(url) ?? createLibraryLoader(kit, url, { cache: pageStorage })
  forKit.set(url, loader)
  return loader
}
