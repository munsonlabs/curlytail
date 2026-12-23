import { randomUUID } from 'node:crypto'
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { basename, dirname, join, relative, sep } from 'node:path'
import { checkedKey } from '../storage/keys'
import type { Storage } from '../types/index'
import { fileLock } from './fileLock'

// A folder read as a file, or a file read as a folder, is nothing there, as it is in a bucket.
const NOTHING_THERE = ['ENOENT', 'EISDIR', 'ENOTDIR']

// A file is written whole beside where it goes and then renamed into place, so a crash mid-write leaves the old one.
const WRITING = '.writing'

// Beside a file, hidden from a listing as a half-written one is.
const beside = (path: string) => join(dirname(path), `.${basename(path)}.${randomUUID()}${WRITING}`)

const nothing = (error: NodeJS.ErrnoException) => (NOTHING_THERE.includes(error.code ?? '') ? undefined : Promise.reject(error))

async function filesIn(path: string): Promise<string[]> {
  const entries = (await readdir(path, { withFileTypes: true }).catch(nothing)) ?? []
  const kept = entries.filter((entry) => !entry.name.endsWith(WRITING))
  const nested = await Promise.all(kept.map(async (entry) => (entry.isDirectory() ? filesIn(join(path, entry.name)) : [join(path, entry.name)])))
  return nested.flat()
}

export function fileStorage(folder: string): Storage {
  const at = (key: string) => join(folder, ...checkedKey(key).split('/'))
  const keyOf = (path: string) => relative(folder, path).split(sep).join('/')

  async function write(key: string, content: string | Uint8Array) {
    const path = at(key)
    const writing = beside(path)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(writing, content)
    await rename(writing, path)
  }

  return {
    read: async (key) => readFile(at(key), 'utf8').catch(nothing),
    readBytes: async (key) => readFile(at(key)).then((buffer) => new Uint8Array(buffer), nothing),
    write,
    writeBytes: write,
    list: async (key) => (await filesIn(key === '' ? folder : at(key))).map(keyOf).sort(),
    remove: async (key) => rm(at(key), { recursive: true, force: true }),
    lock: (key) => fileLock(at(key), beside(at(key))),
  }
}
