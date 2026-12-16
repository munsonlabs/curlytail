import { LIBRARY_ID } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { LIBRARIES_FILE, libraryFolder, publishedFolder } from './places.js'

export const KEPT_FOR_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

const trashFolder = (id) => `trash/${id}`
const aboutFile = (id) => `${trashFolder(id)}/about.json`
const foldersOf = (id) => [libraryFolder(id), publishedFolder(id)]

const withKeptUntil = (library) => ({ ...library, keptUntil: new Date(Date.parse(library.deletedAt) + KEPT_FOR_DAYS * DAY_MS).toISOString() })

/**
 * A deleted library, moved to `trash/<id>/` with what it published and `about.json`, its entry and when it went, kept
 * for `KEPT_FOR_DAYS`; brought back from there. Nothing runs on a timer: what's older goes whenever the trash is read
 * or added to.
 */
export function trashStore({ storage, readJson, writeJson, namesUnder }) {
  const libraries = () => readJson(LIBRARIES_FILE, [])

  async function copyFolder(from, to) {
    for (const key of await storage.list(from)) {
      const bytes = await storage.readBytes(key)
      if (bytes !== undefined) await storage.writeBytes(`${to}${key.slice(from.length)}`, bytes)
    }
  }

  async function kept() {
    const abouts = await Promise.all((await namesUnder('trash')).map((id) => readJson(aboutFile(id), undefined)))
    return abouts
      .filter((about) => about !== undefined)
      .map(withKeptUntil)
      .toSorted((a, b) => b.deletedAt.localeCompare(a.deletedAt))
  }

  async function emptyOld() {
    for (const library of await kept()) if (Date.parse(library.keptUntil) <= Date.now()) await storage.remove(trashFolder(library.id))
  }

  async function trashed() {
    await emptyOld()
    return kept()
  }

  // Copied before anything is removed: a move cut short leaves a library twice, never nowhere.
  async function trash(id) {
    const all = await libraries()
    const library = all.find((each) => each.id === id)
    if (!library) throw new ServerError(`No library "${id}" here.`, 404)
    await emptyOld()
    await storage.remove(trashFolder(id))
    for (const folder of foldersOf(id)) await copyFolder(folder, `${trashFolder(id)}/${folder}`)
    await writeJson(aboutFile(id), { ...library, deletedAt: new Date().toISOString() })
    await writeJson(
      LIBRARIES_FILE,
      all.filter((each) => each.id !== id),
    )
    for (const folder of foldersOf(id)) await storage.remove(folder)
  }

  async function restore(id) {
    await emptyOld()
    const about = LIBRARY_ID.test(id) ? await readJson(aboutFile(id), undefined) : undefined
    if (!about) throw new ServerError(`No library "${id}" in the trash.`, 404)
    const all = await libraries()
    if (all.some((each) => each.id === id)) throw new ServerError(`There's a library "${id}" already: delete it first to bring this one back.`, 409)
    for (const folder of foldersOf(id)) await copyFolder(`${trashFolder(id)}/${folder}`, folder)
    const library = { id: about.id, name: about.name, createdAt: about.createdAt }
    await writeJson(LIBRARIES_FILE, [...all, library])
    await storage.remove(trashFolder(id))
    return library
  }

  return { trashed, trash, restore }
}
