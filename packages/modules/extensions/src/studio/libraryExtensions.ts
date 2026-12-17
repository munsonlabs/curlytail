import { computed, shallowRef } from 'vue'
import type { BlockSpec, ExtendedKit, Kit } from '@curlytail/core'
import { extensionName } from '@curlytail/core/extensions'
import { importModule, kitManifest, withExtensions, withModules } from '@curlytail/core/editing'
import { PUBLISHED_BASE } from '@curlytail/sdk/api'
import type { ExtensionsClient } from '../client'
import { keptPath } from '../paths'
import type { LibraryExtension, ShownExtension } from '../types/index'
import type { Sent } from '../upload'

export interface LibraryExtensionsOptions {
  client: Pick<ExtensionsClient, 'extensions' | 'addExtension' | 'removeExtension' | 'saveExtensionBlocks'>
  library: string
  kit: Kit
  server: string
  load?: (folder: string) => Promise<unknown>
  loadModule?: (url: string) => Promise<unknown>
}

// What the blocks `added` names can draw, by type: what a release is checked with, as it brings them to any build.
export function addedBlocks(kit: Kit, added: ExtendedKit['added']): Record<string, BlockSpec> {
  const types = new Set(added.flatMap((each) => each.blocks))
  return Object.fromEntries(Object.entries(kitManifest(kit).blocks).filter(([type]) => types.has(type)))
}

const keyOf = (list: readonly LibraryExtension[]) => list.map((entry) => entry.dev ?? entry.id).join(' ')

/**
 * The blocks a library adds to its app's kit: each kept copy, loaded from where it's published, then each dev link as
 * it is, so its widgets are edited with them. A copy's blocks are told to the server the first time they load.
 */
export function useLibraryExtensions({ client, library, kit, server, load, loadModule = importModule }: LibraryExtensionsOptions) {
  const kept = shallowRef<LibraryExtension[]>([])
  const extended = shallowRef(kit)
  const result = shallowRef<Pick<ExtendedKit, 'added' | 'failed'>>({ added: [], failed: [] })
  const base = `${server.replace(/\/+$/, '')}${PUBLISHED_BASE}/${library}/`
  // A dev link's module is the page's once it's imported: asked for again under a new address, it's read as it is now.
  let devVersion = 0
  const devUrl = (dev: string) => (devVersion ? `${dev}${dev.includes('?') ? '&' : '?'}t=${devVersion}` : dev)
  const urlOf = (entry: LibraryExtension) => (entry.dev === undefined ? new URL(keptPath(entry.id), base).href : devUrl(entry.dev))

  async function take(list: LibraryExtension[]) {
    kept.value = list
    const copies = await withExtensions(
      kit,
      list.flatMap((entry) => (entry.dev === undefined ? keptPath(entry.id) : [])),
      { load, base },
    )
    const links = await withModules(
      copies.kit,
      list.flatMap((entry) => (entry.dev === undefined ? [] : devUrl(entry.dev))),
      loadModule,
    )
    extended.value = links.kit
    result.value = { added: [...copies.added, ...links.added], failed: [...copies.failed, ...links.failed] }
    tellBlocks(list, copies)
  }

  function tellBlocks(list: LibraryExtension[], copies: ExtendedKit) {
    for (const entry of list) {
      if (entry.dev !== undefined || entry.blocks) continue
      const found = copies.added.find((each) => each.url === urlOf(entry))
      if (found) void client.saveExtensionBlocks(library, entry.id, addedBlocks(copies.kit, [found])).catch(() => undefined)
    }
  }

  const readList = () =>
    client.extensions(library).then(
      (list) => (Array.isArray(list) ? list : undefined),
      () => undefined,
    )

  // Settles whatever happens: a library whose list can't be read, or none of whose load, edits with the app's kit.
  const read = async () => take((await readList()) ?? [])

  // One added or taken off elsewhere (another tab, a teammate) is in the kit from then on.
  async function refresh() {
    const list = await readList()
    if (list && keyOf(list) !== keyOf(kept.value)) await take(list)
  }

  async function reloadDevLinks() {
    devVersion = Date.now()
    await take(kept.value)
  }

  // In place of one called the same, edited with from now on: that one, as `extensions` has it.
  async function add(sent: Sent): Promise<ShownExtension | undefined> {
    await take(await client.addExtension(library, sent))
    if ('zip' in sent) return extensions.value.find((entry) => entry.name === extensionName(sent.name))
    return extensions.value.find((entry) => entry.from === sent.url || entry.dev === sent.url)
  }

  async function remove(id: string) {
    await take(await client.removeExtension(library, id))
  }

  const extensions = computed((): ShownExtension[] =>
    kept.value.map((entry) => {
      const url = urlOf(entry)
      return {
        ...entry,
        url,
        added: result.value.added.find((each) => each.url === url)?.blocks,
        failed: result.value.failed.find((each) => each.url === url)?.problem,
      }
    }),
  )

  return { kit: extended, extensions, read, refresh, reloadDevLinks, add, remove }
}

export type LibraryExtensions = ReturnType<typeof useLibraryExtensions>
