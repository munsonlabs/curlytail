import { shallowRef } from 'vue'
import { isComponent } from '../components/componentSpec'
import { isRecord } from '../definitions/isRecord'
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

// Gzipped, JSON this size is about what a first round trip carries, so one file costs less than a request per widget.
const MOST_BUNDLED = 50_000

const smallBundle = (index: LibraryIndex): string | undefined => (index.bundle && index.bundle.bytes <= MOST_BUNDLED ? index.bundle.file : undefined)

// A bundle names each widget by its file's path from the bundle, so it reads the same from wherever an index points at it.
const byAddress = (bundled: unknown, at: URL): Map<string, unknown> =>
  new Map(isRecord(bundled) ? Object.entries(bundled).map(([file, widget]) => [new URL(file, at).href, widget]) : [])

export function entryLoader({ kit, base, readJson }: EntryLoaderOptions) {
  // By file: a file never changes, so a widget loaded once is loaded for good.
  const loaded = shallowRef(new Map<string, Definition>())
  // By file too: a widget fixed since is another file, and no longer skipped.
  const skipped = shallowRef(new Map<string, SkippedWidget>())
  const pending = new Map<string, Promise<Definition | undefined>>()
  const files = new Map<string, Promise<unknown>>()
  const checkings = new WeakMap<LibraryIndex, Promise<Checking>>()

  // Only the first index a widget is read from has its bundle asked for. After it, only a file the bundle hasn't got is.
  let bundleDecided = false
  let bundle: Promise<Map<string, unknown>> | undefined

  // A bundle that can't be read leaves each widget to its own file.
  function readFile(file: string, index: LibraryIndex): Promise<unknown> {
    const address = new URL(file, base)
    const fromItsFile = () => readJson(address)
    if (!bundleDecided) {
      bundleDecided = true
      const bundleFile = smallBundle(index)
      const at = bundleFile && new URL(bundleFile, base)
      if (at) bundle = readJson(at).then((given) => byAddress(given, at))
    }
    if (!bundle) return fromItsFile()
    return bundle.then((widgets) => (widgets.has(address.href) ? widgets.get(address.href) : fromItsFile()), fromItsFile)
  }

  // Read once, though a component's file is read both to check with and as the widget it is.
  function definitionOf(entry: IndexEntry, index: LibraryIndex): Promise<unknown> {
    if (typeof entry.definition === 'object' && entry.definition !== null) return Promise.resolve(entry.definition)
    if (!files.has(entry.file)) {
      const request = readFile(entry.file, index)
      request.catch(() => files.delete(entry.file))
      files.set(entry.file, request)
    }
    return files.get(entry.file)!
  }

  const checkedAlready = (index: LibraryIndex): boolean => index.checked !== undefined && index.checked === kitStamp(kit())

  // A component that can't be read is left out.
  async function readChecking(index: LibraryIndex): Promise<Checking> {
    const [check, ...read] = await Promise.all([
      loadChecker(),
      ...index.widgets.filter(isComponent).map((entry) => definitionOf(entry, index).catch(() => undefined)),
    ])
    return { check, kit: check.checkingKit(kit(), read) }
  }

  // Said once for each index, as checking costs every reader's device the checker and the time it takes.
  function checkingFor(index: LibraryIndex): Promise<Checking> {
    if (!checkings.has(index)) {
      console.warn(`Curlytail: ${base.href} wasn't checked with this kit, so its widgets are checked as they load.`)
      checkings.set(index, readChecking(index))
    }
    return checkings.get(index)!
  }

  function skip(entry: IndexEntry, problems: SkippedWidget['problems']): undefined {
    skipped.value = new Map(skipped.value).set(entry.file, { id: entry.id, ...(entry.name ? { name: entry.name } : {}), problems })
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
    const request = Promise.all([definitionOf(entry, index), checking]).then(([given, against]) => take(entry, given, against))
    // Forgotten when it fails, so a later ask can try again.
    request.catch(() => pending.delete(entry.file))
    pending.set(entry.file, request)
    return request
  }

  return { loaded, skipped, loadEntry }
}
