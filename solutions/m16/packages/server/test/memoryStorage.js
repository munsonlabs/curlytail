const under = (folder) => (folder === '' ? '' : `${folder}/`)

/** Storage in a Map, for tests: the same six functions as any other, text and bytes kept as they were written. */
export function memoryStorage() {
  const files = new Map()
  return {
    files,
    async read(key) {
      const file = files.get(key)
      return typeof file === 'string' || file === undefined ? file : new TextDecoder().decode(file)
    },
    async readBytes(key) {
      const file = files.get(key)
      return typeof file === 'string' ? new TextEncoder().encode(file) : file
    },
    write: async (key, text) => void files.set(key, text),
    writeBytes: async (key, bytes) => void files.set(key, bytes),
    list: async (folder) => [...files.keys()].filter((key) => key.startsWith(under(folder))).sort(),
    async remove(key) {
      for (const each of files.keys()) if (each === key || each.startsWith(`${key}/`)) files.delete(each)
    },
  }
}
