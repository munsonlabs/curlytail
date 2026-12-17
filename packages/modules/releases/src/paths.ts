export const MODULE_NAME = 'releases'

const API = `/api/${MODULE_NAME}`

export const releasePaths = {
  releases: (library: string) => `${API}/${encodeURIComponent(library)}`,
}
