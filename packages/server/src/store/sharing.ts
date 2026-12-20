import { type Library, type LibrarySharing, LIBRARY_ID, ownerOf } from '@curlytail/sdk/api'
import type { JsonFiles } from './json'
import { libraryFile, trashedAboutFile, trashedFile } from './places'

const SHARING_FILE = 'access.json'

// Kept in the library's folder, so it goes to the trash with it and comes back with it; a webview has its library's.
export function sharingStore({ readJson, writeJson }: JsonFiles) {
  const fileOf = (id: string) => libraryFile(ownerOf(id), SHARING_FILE)

  // Undefined for a library made before it was shared with anyone.
  const sharing = (id: string) => readJson<LibrarySharing | undefined>(fileOf(id), undefined)

  // A library in the trash, and who it was shared with; nothing for one that isn't there.
  async function trashedSharing(id: string): Promise<{ library: Library; sharing?: LibrarySharing } | undefined> {
    if (!LIBRARY_ID.test(id)) return undefined
    const library = await readJson<Library | undefined>(trashedAboutFile(id), undefined)
    return library && { library, sharing: await readJson<LibrarySharing | undefined>(trashedFile(id, fileOf(id)), undefined) }
  }

  return { sharing, writeSharing: (id: string, kept: LibrarySharing) => writeJson(fileOf(id), kept), trashedSharing }
}
