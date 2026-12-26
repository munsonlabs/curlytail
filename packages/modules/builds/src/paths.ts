import { fillPath } from '@curlytail/sdk/api'

export const MODULE_NAME = 'builds'

const API = `/api/${MODULE_NAME}`

// Each route's path as the server answers it, its parts named: written once, for the client and the route list.
export const BUILDS_PATHS = {
  libraries: `${API}/libraries`,
  library: `${API}/libraries/:library`,
} as const

export const buildsPaths = {
  libraries: () => BUILDS_PATHS.libraries,
  library: (id: string) => fillPath(BUILDS_PATHS.library, { library: id }),
}
