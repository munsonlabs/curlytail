import type { BlockSpec, Kit } from '@curlytail/core'
import { specOnly } from '@curlytail/core/editing'
import { partOf } from '@curlytail/sdk/api'
import type { WebviewKit } from '../types/index'

type ExtensionBlocks = (library: string) => Promise<Record<string, BlockSpec>>

// The kit a library's widgets are checked against, as a release checks them: the app's, with the blocks the library's
// extensions add, as specs. Extensions that can't be read (a studio with no extensions module) add none.
export async function libraryKit(kit: Kit, extensionBlocks: ExtensionBlocks, library: string): Promise<Kit> {
  const specs = await extensionBlocks(library).catch(() => ({}))
  return {
    ...kit,
    blocks: { ...kit.blocks, ...Object.fromEntries(Object.entries(specs).map(([type, spec]) => [type, specOnly(spec)])) },
  }
}

export interface LibraryKits {
  kit: Kit
  webviews?: readonly WebviewKit[]
  extensionBlocks?: ExtensionBlocks
}

/** A library's kit, by its id: for a webview's library (`<library>.<webview>`) the webview's own, else the app's. */
export function kitsOf({ kit, webviews = [], extensionBlocks }: LibraryKits) {
  return async (library?: string): Promise<Kit> => {
    const own = webviews.find((webview) => webview.id === partOf(library)?.part)?.kit ?? kit
    return library && extensionBlocks ? libraryKit(own, extensionBlocks, library) : own
  }
}

export type KitOf = ReturnType<typeof kitsOf>

/** A library's samples, by its id: for a webview's library the webview's own, as the studio draws it with, else the app's. */
export function samplesOf({ samples, webviews = [] }: { samples: readonly unknown[]; webviews?: readonly WebviewKit[] }) {
  return (library?: string): readonly unknown[] => webviews.find((webview) => webview.id === partOf(library)?.part)?.samples ?? samples
}

export type SamplesOf = ReturnType<typeof samplesOf>
