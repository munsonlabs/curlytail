import type { FetchFile, IndexCache, LibraryIndex } from '../types'
import { INDEX_FORMAT, INDEX_VERSION, LibraryError } from './format'

// An older one waits for the server, so a rollback can't hide behind it.
const MAX_AGE = 24 * 60 * 60 * 1000

interface IndexSourceOptions {
  cache?: IndexCache
  maxAge?: number
}

// What reading the index takes for granted of each entry: an id, a file, and its match a list of tests.
const isEntry = (entry: unknown): boolean => {
  const { id, file, match } = (entry ?? {}) as Record<string, unknown>
  return typeof id === 'string' && typeof file === 'string' && (match === undefined || Array.isArray(match))
}

function asIndex(value: unknown): LibraryIndex {
  const index = value as Partial<LibraryIndex> | null
  if (index?.format !== INDEX_FORMAT || !Array.isArray(index.widgets)) throw new LibraryError('Not a library index')
  if (!index.widgets.every(isEntry)) throw new LibraryError('A library index lists each widget as { id, file, match }')
  if (Number(index.version) > INDEX_VERSION)
    throw new LibraryError(`Index version ${String(index.version)} is newer than this version of Curlytail understands (${INDEX_VERSION})`)
  return index as LibraryIndex
}

export function indexSource(base: URL, fetchFile: FetchFile, { cache, maxAge = MAX_AGE }: IndexSourceOptions = {}) {
  async function readJson(url: URL, init?: RequestInit): Promise<unknown> {
    const response = await fetchFile(url, init)
    if (!response.ok) throw new LibraryError(`${url.pathname} answered ${response.status}`)
    return response.json()
  }

  const key = `curlytail-index:${base.href}`

  // A store that's full, refused or holds something else is as good as none: the page asks the server, as it would anyway.
  function kept(): LibraryIndex | undefined {
    try {
      const saved = JSON.parse(cache?.getItem(key) ?? 'null') as { savedAt: number; index: unknown } | null
      return saved && Date.now() - saved.savedAt < maxAge ? asIndex(saved.index) : undefined
    } catch {
      return undefined
    }
  }

  function keep(index: LibraryIndex): void {
    try {
      cache?.setItem(key, JSON.stringify({ savedAt: Date.now(), index }))
    } catch {
      // Not kept: the next visit asks the server first.
    }
  }

  // Asked fresh every time: the index is the one file whose name stays put as the library changes.
  const readIndex = (): Promise<LibraryIndex> =>
    readJson(base, { cache: 'no-cache' }).then(
      (value) => {
        const index = asIndex(value)
        keep(index)
        return index
      },
      (why: Error) => Promise.reject(why instanceof LibraryError ? why : new LibraryError(`Couldn't load ${base.pathname}: ${why.message}`)),
    )

  return { readJson, kept, readIndex }
}
