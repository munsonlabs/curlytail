import { ownerOf, partOf } from '@curlytail/sdk/api'

export const LIBRARIES_FILE = 'libraries.json'

export const SETTINGS_FILE = 'settings.json'

export function libraryFolder(id: string): string {
  const part = partOf(id)
  return part ? `libraries/${part.owner}/parts/${part.part}` : `libraries/${id}`
}

export const libraryFile = (id: string, name: string) => `${libraryFolder(id)}/${name}`

export const publishedFolder = (id: string) => `published/${ownerOf(id)}`

export const publishedFile = (id: string, path: string) => `${publishedFolder(id)}/${path}`

// Under modules/, so a module's name never meets a file the library keeps itself.
export const moduleLibraryFolder = (id: string, name: string) => `${libraryFolder(id)}/modules/${name}`

export const moduleStudioFolder = (name: string) => `modules/${name}`

export const TRASH_FOLDER = 'trash'

export const trashFolder = (id: string) => `${TRASH_FOLDER}/${id}`

// A trashed library's folders are kept under its trash folder at the paths they had.
export const trashedFile = (id: string, path: string) => `${trashFolder(id)}/${path}`

export const trashedAboutFile = (id: string) => trashedFile(id, 'about.json')
