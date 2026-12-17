export const MODULE_NAME = 'extensions'

const API = `/api/${MODULE_NAME}`

const part = encodeURIComponent

export const extensionPaths = {
  extensions: (library: string) => `${API}/${part(library)}`,
  fetch: (library: string) => `${extensionPaths.extensions(library)}/fetch`,
  extension: (library: string, id: string) => `${extensionPaths.extensions(library)}/${part(id)}`,
  blocks: (library: string, id: string) => `${extensionPaths.extension(library, id)}/blocks`,
}

// A kept copy as a release names it: its folder, beside what the library publishes.
export const keptPath = (id: string) => `extensions/${id}/`
