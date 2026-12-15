import type { FetchFile, LibraryIndex } from '../types'
import { INDEX_FORMAT, INDEX_VERSION, LibraryError } from './format'

function asIndex(value: unknown): LibraryIndex {
  const index = value as Partial<LibraryIndex> | null
  if (index?.format !== INDEX_FORMAT || !Array.isArray(index.widgets)) throw new LibraryError('Not a library index')
  if (Number(index.version) > INDEX_VERSION)
    throw new LibraryError(`Index version ${String(index.version)} is newer than this version of Curlytail understands (${INDEX_VERSION})`)
  return index as LibraryIndex
}

export function indexSource(base: URL, fetchFile: FetchFile) {
  async function readJson(url: URL, init?: RequestInit): Promise<unknown> {
    const response = await fetchFile(url, init)
    if (!response.ok) throw new LibraryError(`${url.pathname} answered ${response.status}`)
    return response.json()
  }

  // Asked fresh every time: the index is the one file whose name stays put as the library changes.
  const readIndex = (): Promise<LibraryIndex> =>
    readJson(base, { cache: 'no-cache' }).then(asIndex, (why: Error) =>
      Promise.reject(why instanceof LibraryError ? why : new LibraryError(`Couldn't load ${base.pathname}: ${why.message}`)),
    )

  return { readJson, readIndex }
}
