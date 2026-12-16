import type { Storage } from '../types/index'

export interface JsonFiles {
  storage: Storage
  readJson<Value>(key: string, fallback: Value): Promise<Value>
  writeJson(key: string, value: unknown): Promise<void>
  namesUnder(folder: string): Promise<string[]>
}

export function jsonFiles(storage: Storage): JsonFiles {
  async function readJson<Value>(key: string, fallback: Value): Promise<Value> {
    const text = await storage.read(key)
    if (text === undefined) return fallback
    try {
      return JSON.parse(text) as Value
    } catch {
      // Read as the fallback, a broken file would be written over with it by the next save, losing what it held.
      throw new Error(`[curlytail] ${key} isn't JSON: mend or restore it before the studio saves over it.`)
    }
  }

  const writeJson = (key: string, value: unknown) => storage.write(key, JSON.stringify(value, null, 2))

  async function namesUnder(folder: string): Promise<string[]> {
    const keys = await storage.list(folder)
    return [...new Set(keys.map((key) => key.slice(folder.length + 1).split('/')[0]))]
  }

  return { storage, readJson, writeJson, namesUnder }
}
