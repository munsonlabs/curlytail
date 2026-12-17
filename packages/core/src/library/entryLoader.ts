import { shallowRef } from 'vue'
import { readDefinition } from '../definitions/read'
import { kitStamp } from '../kit/kitManifest'
import type { Definition, IndexEntry, Kit, LibraryIndex, SkippedWidget } from '../types'
import { drawableProblems } from './drawable'

interface EntryLoaderOptions {
  kit: () => Kit
  base: URL
  readJson: (url: URL) => Promise<unknown>
}

type Checker = typeof import('./checker')

interface Checking {
  check: Checker
  kit: Kit
}

// Loaded only for a library that wasn't checked against this very kit as it was published.
let checker: Promise<Checker> | undefined
const loadChecker = (): Promise<Checker> => (checker ??= import('./checker'))

export function entryLoader({ kit, base, readJson }: EntryLoaderOptions) {
  // By file: a file never changes, so a widget loaded once is loaded for good.
  const loaded = shallowRef(new Map<string, Definition>())
  const skipped = shallowRef<readonly SkippedWidget[]>([])
  const pending = new Map<string, Promise<Definition | undefined>>()
  const files = new Map<string, Promise<unknown>>()
  const checkings = new WeakMap<LibraryIndex, Promise<Checking>>()

  // Read once, though a component's file is read both to check with and as the widget it is.
  function definitionOf(entry: IndexEntry): Promise<unknown> {
    if (typeof entry.definition === 'object' && entry.definition !== null) return Promise.resolve(entry.definition)
    if (!files.has(entry.file)) {
      const request = readJson(new URL(entry.file, base))
      request.catch(() => files.delete(entry.file))
      files.set(entry.file, request)
    }
    return files.get(entry.file)!
  }

  const checkedAlready = (index: LibraryIndex): boolean => index.checked !== undefined && index.checked === kitStamp(kit())

  // A component has no match, so it's among the entries with none; one that can't be read is left out.
  async function readChecking(index: LibraryIndex): Promise<Checking> {
    const [check, ...read] = await Promise.all([
      loadChecker(),
      ...index.widgets.filter((entry) => !entry.match).map((entry) => definitionOf(entry).catch(() => undefined)),
    ])
    return { check, kit: check.checkingKit(kit(), read) }
  }

  function checkingFor(index: LibraryIndex): Promise<Checking> {
    if (!checkings.has(index)) checkings.set(index, readChecking(index))
    return checkings.get(index)!
  }

  function skip(entry: IndexEntry, issues: SkippedWidget['issues']): undefined {
    skipped.value = [...skipped.value, { id: entry.id, ...(entry.name ? { name: entry.name } : {}), issues }]
    return undefined
  }

  // What drawing reads is checked even under a checked index, as only that tells a file is the widget it was checked as.
  function take(entry: IndexEntry, given: unknown, checking: Checking | undefined): Definition | undefined {
    const undrawable = drawableProblems(given)
    if (undrawable.length) return skip(entry, undrawable)
    const definition = readDefinition(kit(), given as Definition).definition
    const problems = checking?.check.validateDefinition(checking.kit, definition) ?? []
    if (checking?.check.hasErrors(problems)) return skip(entry, checking.check.errorsOnly(problems))
    loaded.value = new Map(loaded.value).set(entry.file, definition)
    return definition
  }

  // Its file, the checker and the components are asked for at once, so the first widget costs one round trip, not two.
  function loadEntry(entry: IndexEntry, index: LibraryIndex): Promise<Definition | undefined> {
    const asked = pending.get(entry.file)
    if (asked) return asked
    const checking = checkedAlready(index) ? undefined : checkingFor(index)
    const request = Promise.all([definitionOf(entry), checking]).then(([given, against]) => take(entry, given, against))
    // Forgotten when it fails, so a later ask can try again.
    request.catch(() => pending.delete(entry.file))
    pending.set(entry.file, request)
    return request
  }

  return { loaded, skipped, loadEntry }
}
