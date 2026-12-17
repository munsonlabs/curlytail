import type { BlockSpec } from '@curlytail/core'
import type { Client } from '@curlytail/sdk/client'
import { extensionPaths, keptPath } from './paths'
import type { LibraryExtension } from './types/index'
import { addExtension, type Sent } from './upload'

export type { DevLink, KeptExtension, LibraryExtension } from './types/index'
export type { Sent } from './upload'

// A library's extensions over the studio's client: its list, adding a zip or a dev link, what a kept copy's blocks are,
// taking one off, and the folders a release names (`keptPaths`).
export function extensionsClient(client: Pick<Client, 'requests'>) {
  const { api, bytes } = client.requests
  const extensions = async (library: string): Promise<LibraryExtension[]> =>
    (await api<{ extensions: LibraryExtension[] }>('GET', extensionPaths.extensions(library))).extensions
  return {
    extensions,
    addExtension: (library: string, sent: Sent) => addExtension({ api, bytes }, library, sent),
    saveExtensionBlocks: async (library: string, id: string, blocks: Record<string, BlockSpec>): Promise<LibraryExtension[]> =>
      (await api<{ extensions: LibraryExtension[] }>('PUT', extensionPaths.blocks(library, id), { blocks })).extensions,
    removeExtension: async (library: string, id: string): Promise<LibraryExtension[]> =>
      (await api<{ extensions: LibraryExtension[] }>('DELETE', extensionPaths.extension(library, id))).extensions,
    keptPaths: async (library: string) => (await extensions(library)).filter((entry) => !entry.dev).map((entry) => keptPath(entry.id)),
  }
}

export type ExtensionsClient = ReturnType<typeof extensionsClient>
