import { type KeptSamples, LIBRARY_ID, ownerOf } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import type { Library, ListedLibrary } from '../types/index'
import type { JsonFiles } from './json'
import { LIBRARIES_FILE, libraryFile, libraryFolder } from './places'

// Folders of published/ the server or a module keeps for itself, and route names.
const RESERVED = ['app', 'runtime', 'samples', 'summary', 'trash']

const MOST_NAME = 80

export const readLibraries = ({ readJson }: Pick<JsonFiles, 'readJson'>) => readJson<Library[]>(LIBRARIES_FILE, [])

export function libraryStore({ readJson, writeJson, namesUnder }: JsonFiles) {
  const libraries = () => readLibraries({ readJson })

  // A webview is there whenever its library is.
  const has = async (id: string) => (await libraries()).some((library) => library.id === ownerOf(id))

  const parts = (id: string) => namesUnder(`${libraryFolder(id)}/parts`)

  const reader =
    <Value>(name: string, fallback: Value) =>
    (id: string) =>
      readJson<Value>(libraryFile(id, name), fallback)
  const writer =
    <Value>(name: string) =>
    (id: string, value: Value) =>
      writeJson(libraryFile(id, name), value)

  const drafts = reader<unknown[]>('drafts.json', [])

  const list = async (): Promise<ListedLibrary[]> =>
    Promise.all((await libraries()).map(async (library) => ({ ...library, widgets: (await drafts(library.id)).length })))

  async function create({ id, name }: { id?: unknown; name?: unknown }): Promise<Library> {
    if (typeof id !== 'string' || !LIBRARY_ID.test(id))
      throw new ServerError(`${JSON.stringify(id ?? '')} isn't a library's id: lowercase letters, digits and dashes.`)
    if (typeof name === 'string' && name.trim().length > MOST_NAME)
      throw new ServerError(`A library's name is at most ${MOST_NAME} characters, as every page that lists it shows it whole.`)
    if (RESERVED.includes(id)) throw new ServerError(`"${id}" is a folder the server keeps for itself: pick another id.`)
    if (await has(id)) throw new ServerError(`There's already a library "${id}".`, 409)
    const library = { id, name: (typeof name === 'string' && name.trim()) || id, createdAt: new Date().toISOString() }
    await writeJson(LIBRARIES_FILE, [...(await libraries()), library])
    return library
  }

  return {
    libraries,
    list,
    has,
    parts,
    create,
    drafts,
    writeDrafts: writer<unknown[]>('drafts.json'),
    // Undefined when a library has never had any, so the studio starts it with the kit's.
    layouts: reader<unknown[] | undefined>('layouts.json', undefined),
    writeLayouts: writer<unknown[]>('layouts.json'),
    theme: reader<Record<string, unknown>>('theme.json', {}),
    writeTheme: writer<Record<string, unknown>>('theme.json'),
    themeTemplate: reader<Record<string, unknown> | null>('theme-template.json', null),
    writeThemeTemplate: writer<Record<string, unknown> | null>('theme-template.json'),
    icons: reader<Record<string, unknown>>('icons.json', {}),
    writeIcons: writer<Record<string, unknown>>('icons.json'),
    samples: reader<KeptSamples>('samples.json', {}),
    writeSamples: writer<KeptSamples>('samples.json'),
  }
}

export type LibraryStore = ReturnType<typeof libraryStore>
