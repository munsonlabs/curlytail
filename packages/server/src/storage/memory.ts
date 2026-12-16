import type { Storage } from '../types/index'
import { checkedKey, keysUnder } from './keys'

/** A Storage in memory, for tests: `files` is what it holds, by key. */
export function memoryStorage(): Storage & { files: Map<string, string | Uint8Array> } {
  const files = new Map<string, string | Uint8Array>()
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
    write: async (key, text) => void files.set(checkedKey(key), text),
    writeBytes: async (key, bytes) => void files.set(checkedKey(key), bytes),
    list: async (folder) => [...files.keys()].filter((key) => key.startsWith(keysUnder(folder))).sort(),
    async remove(key) {
      for (const each of files.keys()) if (each === key || each.startsWith(`${key}/`)) files.delete(each)
    },
  }
}
