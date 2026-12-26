import type { BlockSpec } from '@curlytail/core'
import { EXTENSION_MANIFEST, extensionFileType, extensionName, isExtensionId, manifestOf, MOST_EXTENSIONS } from '@curlytail/core/extensions'
import { bundleProblem } from '@curlytail/sdk/extensions'
import { ownerOf } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import type { DevLink, ExtensionsStore, KeptExtension, KeptManifest, LibraryExtension, SentBundle } from '../types/index'
import { fingerprint } from './fingerprint'

const LIST_FILE = 'list.json'

const addition = (by?: string) => ({ addedAt: new Date().toISOString(), ...(by && { addedBy: by }) })

const isListed = (entry: unknown): entry is LibraryExtension =>
  typeof entry === 'object' && entry !== null && typeof (entry as { id?: unknown }).id === 'string'

const keptFolder = (id: string) => `extensions/${id}`

/**
 * A library's extensions: copies of their builds kept beside what it publishes (`published/<library>/extensions/<id>/`,
 * named for what they are and what's in them), served from there, and the list it edits with in the module's own
 * folder. A copy taken off the list stays while a release names it, and goes once none does.
 */
export function extensionList(store: ExtensionsStore) {
  const published = (library: string) => store.published(ownerOf(library))

  async function extensions(library: string): Promise<LibraryExtension[]> {
    const list = await store.library(ownerOf(library)).readJson<unknown>(LIST_FILE, [])
    return Array.isArray(list) ? list.filter(isListed) : []
  }

  const saveExtensions = (library: string, list: LibraryExtension[]) => store.library(ownerOf(library)).writeJson(LIST_FILE, list)

  // Every kept copy a release names, as its index says: a release never changes, so what it brings stays.
  async function released(library: string): Promise<string[]> {
    const { storage } = published(library)
    const indexes = (await storage.list('versions')).filter((key) => key.endsWith('/index.json'))
    const named = await Promise.all(
      indexes.map(async (key) => {
        const index = JSON.parse((await storage.read(key)) ?? '{}') as { extensions?: unknown }
        return Array.isArray(index.extensions) ? index.extensions.map((path) => String(path).split('/')[1] ?? '') : []
      }),
    )
    return named.flat()
  }

  async function prune(library: string, gone: string[], list: LibraryExtension[]) {
    const named = await released(library)
    for (const kept of gone) {
      if (!isExtensionId(kept) || list.some((entry) => entry.id === kept) || named.includes(kept)) continue
      await published(library).storage.remove(keptFolder(kept))
    }
  }

  // In place of one called the same, once there's room: the one it replaces goes, unless a release names it.
  async function put(library: string, entry: LibraryExtension, writeCopy: () => Promise<void> = async () => {}) {
    const current = await extensions(library)
    const others = current.filter((each) => each.name !== entry.name)
    if (others.length >= MOST_EXTENSIONS) throw new ServerError(`A library has ${MOST_EXTENSIONS} extensions at most: take one off first.`)
    await writeCopy()
    const list = [...others, entry]
    await saveExtensions(library, list)
    await prune(
      library,
      current.filter((each) => each.name === entry.name && each.id !== entry.id).map((each) => each.id),
      list,
    )
    return list
  }

  async function addExtension(library: string, { name, files, manifest, from, by }: SentBundle) {
    const problem = bundleProblem(files, manifest)
    if (problem) throw new ServerError(`${problem}.`)
    const { entry, styles } = manifestOf(manifest)!
    const called = extensionName(name)
    const id = `${called}.${await fingerprint(files)}`
    const kept: KeptManifest = {
      entry,
      styles,
      name: called,
      files: Object.keys(files).length,
      size: Object.values(files).reduce((sum, bytes) => sum + bytes.length, 0),
    }
    const listed: KeptExtension = { ...kept, id, ...(from && { from }), ...addition(by) }
    return put(library, listed, async () => {
      const { storage } = published(library)
      for (const [path, bytes] of Object.entries(files)) await storage.writeBytes(`${keptFolder(id)}/${path}`, bytes, extensionFileType(path))
      await storage.write(`${keptFolder(id)}/${EXTENSION_MANIFEST}`, JSON.stringify(kept))
    })
  }

  // Named `name`, else for the module's folder (`chart` of `/chart/src/index.ts`), else its server (`localhost-5211`).
  async function addDevLink(library: string, { url, name, by }: { url: string; name?: string; by?: string }) {
    const { pathname, host } = new URL(url)
    const folder = pathname.split('/').findLast((part) => part && !/^(?:src|dist|index\.(?:m?js|ts))$/.test(part))
    const called = extensionName(name ?? folder ?? host)
    const link: DevLink = { name: called, id: `dev-${called}`, dev: url, ...addition(by) }
    return put(library, link)
  }

  async function saveBlocks(library: string, id: string, blocks: Record<string, BlockSpec>) {
    const list = await extensions(library)
    if (!list.some((entry) => entry.id === id && !entry.dev)) throw new ServerError(`${library} has no extension ${id}.`, 404)
    const next = list.map((entry) => (entry.id === id ? { ...entry, blocks } : entry))
    await saveExtensions(library, next)
    return next
  }

  async function removeExtension(library: string, id: string) {
    const list = (await extensions(library)).filter((entry) => entry.id !== id)
    await saveExtensions(library, list)
    await prune(library, [id], list)
    return list
  }

  // A release put back brings its extensions again: its kept copies are the list, each as it says of itself. Those it
  // takes off go as one taken off would, and it answers their names.
  async function restoreList(library: string, ids: readonly string[]) {
    const listedBefore = await extensions(library)
    const { readJson } = published(library)
    const said = (id: string) => readJson<KeptManifest | undefined>(`${keptFolder(id)}/${EXTENSION_MANIFEST}`, undefined)
    const list: KeptExtension[] = []
    for (const id of ids.filter(isExtensionId)) {
      const kept = await said(id)
      if (kept) list.push({ ...kept, id })
    }
    await saveExtensions(library, list)
    await prune(
      library,
      listedBefore.map((entry) => entry.id),
      list,
    )
    return listedBefore.filter((entry) => !list.some((each) => each.id === entry.id)).map((entry) => entry.name)
  }

  return { extensions, addExtension, addDevLink, saveBlocks, removeExtension, restoreList }
}
