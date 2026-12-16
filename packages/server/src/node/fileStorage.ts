import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'
import { checkedKey } from '../storage/keys'
import type { Storage } from '../types/index'

// A folder read as a file, or a file read as a folder, is nothing there, as it is in a bucket.
const NOTHING_THERE = ['ENOENT', 'EISDIR', 'ENOTDIR']

const nothing = (error: NodeJS.ErrnoException) => (NOTHING_THERE.includes(error.code ?? '') ? undefined : Promise.reject(error))

async function filesIn(path: string): Promise<string[]> {
  const entries = (await readdir(path, { withFileTypes: true }).catch(nothing)) ?? []
  const nested = await Promise.all(entries.map(async (entry) => (entry.isDirectory() ? filesIn(join(path, entry.name)) : [join(path, entry.name)])))
  return nested.flat()
}

export function fileStorage(folder: string): Storage {
  const at = (key: string) => join(folder, ...checkedKey(key).split('/'))
  const keyOf = (path: string) => relative(folder, path).split(sep).join('/')

  async function write(key: string, content: string | Uint8Array) {
    await mkdir(dirname(at(key)), { recursive: true })
    await writeFile(at(key), content)
  }

  return {
    read: async (key) => readFile(at(key), 'utf8').catch(nothing),
    readBytes: async (key) => readFile(at(key)).then((buffer) => new Uint8Array(buffer), nothing),
    write,
    writeBytes: (key, bytes) => write(key, bytes),
    list: async (key) => (await filesIn(key === '' ? folder : at(key))).map(keyOf).sort(),
    remove: async (key) => rm(at(key), { recursive: true, force: true }),
  }
}
