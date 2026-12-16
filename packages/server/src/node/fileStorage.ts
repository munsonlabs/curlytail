import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import type { Storage } from '../types/index'

const missing = (error: NodeJS.ErrnoException) => (error.code === 'ENOENT' ? null : Promise.reject(error))

export function fileStorage(folder: string): Storage {
  function at(key: string) {
    const path = join(folder, ...key.split('/'))
    if (relative(folder, path).startsWith('..')) throw new Error(`[curlytail] fileStorage was given a key outside its folder: "${key}".`)
    return path
  }
  return {
    answers: async () => true,
    read: (key) => readFile(at(key), 'utf8').catch(missing),
    async write(key, json) {
      await mkdir(dirname(at(key)), { recursive: true })
      await writeFile(at(key), json)
    },
  }
}
