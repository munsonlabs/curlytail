import { fillPath } from '@curlytail/sdk/api'

export const MODULE_NAME = 'extensions'

const API = `/api/${MODULE_NAME}`

// Each route's path as the server answers it, its parts named: written once, for the client and the route list.
export const EXTENSIONS_PATHS = {
  extensions: `${API}/:library`,
  fetch: `${API}/:library/fetch`,
  extension: `${API}/:library/:id`,
  blocks: `${API}/:library/:id/blocks`,
} as const

export const extensionPaths = {
  extensions: (library: string) => fillPath(EXTENSIONS_PATHS.extensions, { library }),
  fetch: (library: string) => fillPath(EXTENSIONS_PATHS.fetch, { library }),
  extension: (library: string, id: string) => fillPath(EXTENSIONS_PATHS.extension, { library, id }),
  blocks: (library: string, id: string) => fillPath(EXTENSIONS_PATHS.blocks, { library, id }),
}

// A kept copy as a release names it: its folder, beside what the library publishes.
export const keptPath = (id: string) => `extensions/${id}/`
