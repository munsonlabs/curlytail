import type { Storage } from '../types/index'
import { checkedKey } from './keys'

const STUDIO_FOLDER = /^[a-z0-9][a-z0-9-]{0,62}$/

export function within(storage: Storage, folder: string): Storage {
  checkedKey(folder)
  const at = (key: string) => `${folder}/${checkedKey(key)}`
  const atFolder = (key: string) => (key === '' ? folder : at(key))
  return {
    read: async (key) => storage.read(at(key)),
    readBytes: async (key) => storage.readBytes(at(key)),
    write: async (key, text) => storage.write(at(key), text),
    writeBytes: async (key, bytes, type) => storage.writeBytes(at(key), bytes, type),
    list: async (key) => (await storage.list(atFolder(key))).map((found) => found.slice(folder.length + 1)),
    remove: async (key) => storage.remove(at(key)),
    ...(storage.lock && { lock: (key: string) => storage.lock!(at(key)) }),
  }
}

export function inFolder(storage: Storage, folder = ''): Storage {
  if (!folder) return storage
  if (!STUDIO_FOLDER.test(folder)) throw new Error(`[curlytail] "${folder}" isn't a studio's folder: lowercase letters, digits and dashes.`)
  return within(storage, `studios/${folder}`)
}
