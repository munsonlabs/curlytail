import { shallowReactive, watchEffect } from 'vue'
import type { Kit } from '@curlytail/core'
import { showExtensionStyles } from '@curlytail/core/editing'
import type { Host } from '@curlytail/editor/host'
import { ownerOf } from '@curlytail/sdk/api'
import { extensionsClient } from '../client'
import { followDevLinks } from './followDevLinks'
import { type LibraryExtensions, useLibraryExtensions } from './libraryExtensions'

export type ForLibrary = LibraryExtensions & { extensionsRead: Promise<void> }

// Each library's own blocks, added to a kit (its app's, or a webview's) once a kit, and the folders a release names.
export function extensionsService(host: Host) {
  const client = extensionsClient(host.client)
  const libraries = shallowReactive(new Map<string, Map<Kit, ForLibrary>>())

  function made(library: string, kit: Kit): ForLibrary {
    const own = useLibraryExtensions({ client, library, kit, server: host.origin() })
    return { ...own, extensionsRead: own.read() }
  }

  // One watch on a library's dev links, whichever kits they're added to, each loaded again when one's rebuilt.
  function followLibrary(owner: string) {
    const kits = () => [...(libraries.get(owner)?.values() ?? [])]
    followDevLinks({
      links: () => kits()[0]?.extensions.value.flatMap((entry) => (entry.dev === undefined ? [] : entry.dev)) ?? [],
      rebuilt: async () => {
        await Promise.all(kits().map((own) => own.reloadDevLinks()))
      },
    })
  }

  // A webview's are its library's: the same list, added to the webview's own kit.
  function forLibrary(library: string, kit: Kit): ForLibrary {
    const owner = ownerOf(library)
    if (!libraries.has(owner)) {
      libraries.set(owner, new Map())
      followLibrary(owner)
    }
    const kits = libraries.get(owner)!
    if (!kits.has(kit)) kits.set(kit, made(owner, kit))
    return kits.get(kit)!
  }

  const each = () => [...libraries.values()].flatMap((kits) => [...kits.values()])
  const refresh = () => Promise.all(each().map((own) => own.refresh()))

  // An extension's styles are the whole page's: only the open library's are on.
  function showOpenLibrarysStyles() {
    watchEffect(() => {
      const open = host.openLibrary()
      const own = open ? [...(libraries.get(open)?.values() ?? [])][0] : undefined
      showExtensionStyles(own?.extensions.value.flatMap((entry) => (entry.dev === undefined ? entry.url : [])) ?? [])
    })
    globalThis.document?.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void refresh())
  }

  return { forLibrary, keptPaths: client.keptPaths, refresh, showOpenLibrarysStyles }
}

export type ExtensionsStudioService = ReturnType<typeof extensionsService>

// Its own parts read all of it, where the map types it only as far as other modules may rely on it.
export const extensionsOf = (host: Pick<Host, 'service'>) => host.service('extensions') as ExtensionsStudioService
