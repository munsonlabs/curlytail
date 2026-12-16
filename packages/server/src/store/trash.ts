import { LIBRARY_ID, type Library, type TrashedLibrary } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import type { JsonFiles } from './json'
import { readLibraries } from './libraries'
import { LIBRARIES_FILE, libraryFolder, publishedFolder, TRASH_FOLDER, trashFolder, trashedAboutFile, trashedFile } from './places'

const KEPT_FOR_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

const foldersOf = (id: string) => [libraryFolder(id), publishedFolder(id)]

const withKeptUntil = (library: Omit<TrashedLibrary, 'keptUntil'>): TrashedLibrary => ({
  ...library,
  keptUntil: new Date(Date.parse(library.deletedAt) + KEPT_FOR_DAYS * DAY_MS).toISOString(),
})

export function trashStore({ storage, readJson, writeJson, namesUnder }: JsonFiles) {
  const libraries = () => readLibraries({ readJson })

  async function copyFolder(from: string, to: string) {
    for (const key of await storage.list(from)) {
      const bytes = await storage.readBytes(key)
      if (bytes !== undefined) await storage.writeBytes(`${to}${key.slice(from.length)}`, bytes)
    }
  }

  async function kept(): Promise<TrashedLibrary[]> {
    const abouts = await Promise.all(
      (await namesUnder(TRASH_FOLDER)).map((id) => readJson<TrashedLibrary | undefined>(trashedAboutFile(id), undefined)),
    )
    return abouts
      .filter((about) => about !== undefined)
      .map(withKeptUntil)
      .toSorted((a, b) => b.deletedAt.localeCompare(a.deletedAt))
  }

  async function emptyOld() {
    for (const library of await kept()) if (Date.parse(library.keptUntil) <= Date.now()) await storage.remove(trashFolder(library.id))
  }

  async function trashed(): Promise<TrashedLibrary[]> {
    await emptyOld()
    return kept()
  }

  // The one id's file read, not the whole trash listed: a library there keeps its history and every release.
  async function holds(id: unknown): Promise<boolean> {
    if (typeof id !== 'string' || !LIBRARY_ID.test(id)) return false
    const about = await readJson<TrashedLibrary | undefined>(trashedAboutFile(id), undefined)
    return about !== undefined && Date.parse(withKeptUntil(about).keptUntil) > Date.now()
  }

  // Copied before anything is removed: a move cut short leaves a library twice, never nowhere.
  async function trash(id: string) {
    const all = await libraries()
    const library = all.find((each) => each.id === id)
    if (!library) throw new ServerError(`No library "${id}" here.`, 404)
    await emptyOld()
    await storage.remove(trashFolder(id))
    for (const folder of foldersOf(id)) await copyFolder(folder, trashedFile(id, folder))
    await writeJson(trashedAboutFile(id), { ...library, deletedAt: new Date().toISOString() })
    await writeJson(
      LIBRARIES_FILE,
      all.filter((each) => each.id !== id),
    )
    for (const folder of foldersOf(id)) await storage.remove(folder)
  }

  async function restore(id: string): Promise<Library> {
    await emptyOld()
    const about = LIBRARY_ID.test(id) ? await readJson<TrashedLibrary | undefined>(trashedAboutFile(id), undefined) : undefined
    if (!about) throw new ServerError(`No library "${id}" in the trash.`, 404)
    const all = await libraries()
    if (all.some((each) => each.id === id)) throw new ServerError(`There's a library "${id}" already: delete it first to bring this one back.`, 409)
    for (const folder of foldersOf(id)) await copyFolder(trashedFile(id, folder), folder)
    const library = { id: about.id, name: about.name, createdAt: about.createdAt }
    await writeJson(LIBRARIES_FILE, [...all, library])
    await storage.remove(trashFolder(id))
    return library
  }

  return { trashed, holds, trash, restore }
}
