import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'

const missing = (error) => (error.code === 'ENOENT' ? null : Promise.reject(error))

/** Storage as files in `folder`, a key its path there: `read` (null when there's none) and `write`. */
export function fileStorage(folder) {
  function at(key) {
    const path = join(folder, ...key.split('/'))
    if (relative(folder, path).startsWith('..')) throw new Error(`[curlytail] fileStorage was given a key outside its folder: "${key}".`)
    return path
  }
  return {
    answers: async () => true,
    read: (key) => readFile(at(key), 'utf8').catch(missing),
    async write(key, text) {
      await mkdir(dirname(at(key)), { recursive: true })
      await writeFile(at(key), text)
    },
  }
}
