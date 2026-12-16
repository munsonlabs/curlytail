import { type KeptSamples, LIBRARY_ID, partOf } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import type { Library } from '../types/index'
import type { JsonFiles } from './json'
import { LIBRARIES_FILE, libraryFile, libraryFolder } from './places'

// Folders of published/ the server or a module keeps for itself, and route names.
const RESERVED = ['app', 'runtime', 'samples', 'summary', 'trash']

export function libraryStore({ storage, readJson, writeJson, namesUnder }: JsonFiles) {
  const libraries = () => readJson<Library[]>(LIBRARIES_FILE, [])

  // A webview is there whenever its library is.
  const has = async (id: string) => (await libraries()).some((library) => library.id === (partOf(id)?.owner ?? id))

  const parts = (id: string) => namesUnder(`${libraryFolder(id)}/parts`)

  const reader =
    <Value>(name: string, fallback: Value) =>
    (id: string) =>
      readJson<Value>(libraryFile(id, name), fallback)
  const writer =
    <Value>(name: string) =>
    (id: string, value: Value) =>
      writeJson(libraryFile(id, name), value)

  async function create({ id, name }: { id: string; name?: string }): Promise<Library> {
    if (!LIBRARY_ID.test(id)) throw new ServerError(`"${id}" isn't a library's id: lowercase letters, digits and dashes.`)
    if (RESERVED.includes(id)) throw new ServerError(`"${id}" is a folder the server keeps for itself: pick another id.`)
    if (await has(id)) throw new ServerError(`There's already a library "${id}".`, 409)
    const library = { id, name: name?.trim() || id, createdAt: new Date().toISOString() }
    await writeJson(LIBRARIES_FILE, [...(await libraries()), library])
    return library
  }

  // Its folder first: a library still listed with nothing in it is better than one gone with its drafts left behind.
  async function remove(id: string) {
    const all = await libraries()
    if (!all.some((library) => library.id === id)) throw new ServerError(`No library "${id}" here.`, 404)
    await storage.remove(libraryFolder(id))
    await writeJson(
      LIBRARIES_FILE,
      all.filter((library) => library.id !== id),
    )
  }

  return {
    libraries,
    has,
    parts,
    create,
    remove,
    drafts: reader<unknown[]>('drafts.json', []),
    saveDrafts: writer<unknown[]>('drafts.json'),
    // Undefined when a library has never had any, so the studio starts it with the kit's.
    layouts: reader<unknown[] | undefined>('layouts.json', undefined),
    saveLayouts: writer<unknown[]>('layouts.json'),
    theme: reader<Record<string, unknown>>('theme.json', {}),
    saveTheme: writer<Record<string, unknown>>('theme.json'),
    icons: reader<Record<string, unknown>>('icons.json', {}),
    saveIcons: writer<Record<string, unknown>>('icons.json'),
    samples: reader<KeptSamples>('samples.json', {}),
    saveSamples: writer<KeptSamples>('samples.json'),
  }
}

export type LibraryStore = ReturnType<typeof libraryStore>
