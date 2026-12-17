/** JSON by key over `storage`: a missing or broken file read as its `fallback`, and the names just under a folder. */
export function jsonFiles(storage) {
  async function readJson(key, fallback) {
    const text = await storage.read(key)
    if (text === undefined) return fallback
    try {
      return JSON.parse(text)
    } catch {
      return fallback
    }
  }

  const writeJson = (key, value) => storage.write(key, JSON.stringify(value, null, 2))

  async function namesUnder(folder) {
    const keys = await storage.list(folder)
    return [...new Set(keys.map((key) => key.slice(folder.length + 1).split('/')[0]))]
  }

  return { storage, readJson, writeJson, namesUnder }
}
