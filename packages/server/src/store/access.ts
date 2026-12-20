import { type Library, type LibraryAccess, LIBRARY_ID, ownerOf } from '@curlytail/sdk/api'
import type { JsonFiles } from './json'
import { libraryFile } from './places'

const ACCESS_FILE = 'access.json'

// Kept in the library's folder, so it goes to the trash with it and comes back with it; a webview has its library's.
export function accessStore({ readJson, writeJson }: JsonFiles) {
  const fileOf = (id: string) => libraryFile(ownerOf(id), ACCESS_FILE)

  // Undefined for a library made before it was shared with anyone.
  const access = (id: string) => readJson<LibraryAccess | undefined>(fileOf(id), undefined)

  // A library in the trash, and who it was shared with; nothing for one that isn't there.
  async function trashedAccess(id: string): Promise<{ library: Library; access?: LibraryAccess } | undefined> {
    if (!LIBRARY_ID.test(id)) return undefined
    const library = await readJson<Library | undefined>(`trash/${id}/about.json`, undefined)
    return library && { library, access: await readJson<LibraryAccess | undefined>(`trash/${id}/${fileOf(id)}`, undefined) }
  }

  return { access, writeAccess: (id: string, kept: LibraryAccess) => writeJson(fileOf(id), kept), trashedAccess }
}
