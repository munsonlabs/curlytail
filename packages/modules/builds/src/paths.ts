export const MODULE_NAME = 'builds'

const API = `/api/${MODULE_NAME}`

export const buildsPaths = {
  libraries: () => `${API}/libraries`,
  library: (id: string) => `${API}/libraries/${encodeURIComponent(id)}`,
}
