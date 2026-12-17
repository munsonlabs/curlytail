import { shallowRef } from 'vue'
import { readDefinition } from '../definitions/read'
import { kitStamp } from '../kit/kitManifest'
import type { Definition, IndexEntry, Kit, LibraryIndex, SkippedWidget } from '../types'

interface EntryLoaderOptions {
  kit: () => Kit
  base: URL
  readJson: (url: URL) => Promise<unknown>
}

type Checker = typeof import('../definitions/validate')

// Loaded only for a library that wasn't checked against this very kit as it was published.
let checker: Promise<Checker> | undefined
const loadChecker = (): Promise<Checker> => (checker ??= import('../definitions/validate'))

export function entryLoader({ kit, base, readJson }: EntryLoaderOptions) {
  // By file: a file never changes, so a widget loaded once is loaded for good.
  const loaded = shallowRef(new Map<string, Definition>())
  const skipped = shallowRef<readonly SkippedWidget[]>([])
  const pending = new Map<string, Promise<Definition | undefined>>()

  const definitionOf = async (entry: IndexEntry): Promise<unknown> =>
    typeof entry.definition === 'object' && entry.definition !== null ? entry.definition : readJson(new URL(entry.file, base))

  const checkedAlready = (index: LibraryIndex): boolean => index.checked !== undefined && index.checked === kitStamp(kit())

  function take(entry: IndexEntry, given: unknown, check: Checker | undefined): Definition | undefined {
    const definition = readDefinition(kit(), given as Definition).definition
    const issues = check?.validateDefinition(kit(), definition) ?? []
    if (check?.hasErrors(issues)) {
      skipped.value = [...skipped.value, { id: entry.id, ...(entry.name ? { name: entry.name } : {}), issues: check.errorsOnly(issues) }]
      return undefined
    }
    loaded.value = new Map(loaded.value).set(entry.file, definition)
    return definition
  }

  // Its file and the checker are asked for at once, so the first widget costs one round trip, not two.
  function loadEntry(entry: IndexEntry, index: LibraryIndex): Promise<Definition | undefined> {
    const asked = pending.get(entry.file)
    if (asked) return asked
    const check = checkedAlready(index) ? undefined : loadChecker()
    const request = Promise.all([definitionOf(entry), check]).then(([given, checking]) => take(entry, given, checking))
    // Forgotten when it fails, so a later ask can try again.
    request.catch(() => pending.delete(entry.file))
    pending.set(entry.file, request)
    return request
  }

  return { loaded, skipped, loadEntry }
}
