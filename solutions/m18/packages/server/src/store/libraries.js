import { LIBRARY_ID } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { LIBRARIES_FILE, libraryFile } from './places.js'

// Names the server's own routes take under /api/libraries/.
const RESERVED = ['trash']

/** The libraries, and what each keeps while it's edited, a JSON file each in its folder. */
export function libraryStore({ readJson, writeJson }) {
  const libraries = () => readJson(LIBRARIES_FILE, [])
  const has = async (id) => (await libraries()).some((library) => library.id === id)

  const reader = (name, fallback) => (id) => readJson(libraryFile(id, name), fallback)
  const writer = (name) => (id, value) => writeJson(libraryFile(id, name), value)
  const drafts = reader('drafts.json', [])

  const list = async () => Promise.all((await libraries()).map(async (library) => ({ ...library, widgets: (await drafts(library.id)).length })))

  async function create({ id, name }) {
    if (typeof id !== 'string' || !LIBRARY_ID.test(id))
      throw new ServerError(`${JSON.stringify(id ?? '')} isn't a library's id: lowercase letters, digits and dashes.`)
    if (RESERVED.includes(id)) throw new ServerError(`"${id}" is a name the server keeps for itself: pick another id.`)
    if (await has(id)) throw new ServerError(`There's already a library "${id}".`, 409)
    const library = { id, name: (typeof name === 'string' && name.trim()) || id, createdAt: new Date().toISOString() }
    await writeJson(LIBRARIES_FILE, [...(await libraries()), library])
    return library
  }

  return {
    libraries,
    has,
    list,
    create,
    drafts,
    saveDrafts: writer('drafts.json'),
    // Undefined until a library has any, so a studio starts it with the kit's.
    layouts: reader('layouts.json', undefined),
    saveLayouts: writer('layouts.json'),
    theme: reader('theme.json', {}),
    saveTheme: writer('theme.json'),
  }
}
