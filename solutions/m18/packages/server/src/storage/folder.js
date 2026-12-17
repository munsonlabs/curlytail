import { checkedKey } from './keys.js'

const STUDIO_FOLDER = /^[a-z0-9][a-z0-9-]{0,62}$/

/** Storage seen from inside `folder` of other storage: every key under it, and none can climb out, `..` included. */
export function within(storage, folder) {
  checkedKey(folder)
  const at = (key) => `${folder}/${checkedKey(key)}`
  const atFolder = (key) => (key === '' ? folder : at(key))
  return {
    read: async (key) => storage.read(at(key)),
    readBytes: async (key) => storage.readBytes(at(key)),
    write: async (key, text) => storage.write(at(key), text),
    writeBytes: async (key, bytes, type) => storage.writeBytes(at(key), bytes, type),
    list: async (key) => (await storage.list(atFolder(key))).map((found) => found.slice(folder.length + 1)),
    remove: async (key) => storage.remove(at(key)),
  }
}

/** A studio's storage in `studios/<folder>/` of shared storage, so previews share a bucket and nothing in it; none, the storage as it is. */
export function inFolder(storage, folder = '') {
  if (!folder) return storage
  if (!STUDIO_FOLDER.test(folder)) throw new Error(`[curlytail] "${folder}" isn't a studio's folder: lowercase letters, digits and dashes.`)
  return within(storage, `studios/${folder}`)
}
