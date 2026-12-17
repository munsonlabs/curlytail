import { computed, shallowRef } from 'vue'
import { definitionMatches } from '../definitions/match'
import { withIcons } from '../theme/icons'
import { withVars } from '../theme/withVars'
import type {
  Definition,
  ExtensionFailure,
  FetchFile,
  Kit,
  LayoutDefinition,
  LibraryIndex,
  LibraryLoader,
  LibraryLoaderOptions,
  PickOptions,
  TokenValues,
} from '../types'
import { entryLoader } from './entryLoader'
import { hasVars } from './format'
import { indexSource } from './indexSource'
import { layoutLoader } from './layoutLoader'

const NO_VARS: TokenValues = Object.freeze({})

const browserFetch: FetchFile = (url, init) => fetch(url, init)

const sameJson = (one: unknown, other: unknown): boolean => JSON.stringify(one) === JSON.stringify(other)

export function createLibraryLoader(kit: Kit, indexUrl: string | URL, options: LibraryLoaderOptions = {}): LibraryLoader {
  const base = new URL(indexUrl, globalThis.location?.href)
  const { readJson, kept, readIndex } = indexSource(base, options.fetch ?? browserFetch, options)
  const extended = shallowRef(kit)
  const failed = shallowRef<readonly ExtensionFailure[]>([])
  const { loaded, skipped, loadEntry } = entryLoader({ kit: () => extended.value, base, readJson })
  const layoutSource = layoutLoader(base, readJson)
  const index = shallowRef<LibraryIndex>()
  const error = shallowRef<Error>()

  // Only a library that names extensions loads what adds them, and its widgets are checked against the kit they make.
  let extendedFor: readonly string[] = []
  async function extendFor(read: LibraryIndex): Promise<void> {
    const wanted = read.extensions ?? []
    if (sameJson(wanted, extendedFor)) return
    const { withExtensions } = await import('../extensions/withExtensions')
    const result = await withExtensions(kit, wanted, { base, load: options.loadExtension })
    extendedFor = wanted
    extended.value = result.kit
    failed.value = result.failed
  }

  const fromCache = kept()
  const fromServer = readIndex()
  const ready = (fromCache ? Promise.resolve(fromCache) : fromServer).then(async (read) => {
    await extendFor(read)
    return (index.value = read)
  })
  ready.catch((why: Error) => (error.value = why))

  const definitions = computed(() =>
    (index.value?.widgets ?? []).map((entry) => loaded.value.get(entry.file)).filter((found): found is Definition => !!found),
  )
  const vars = computed(() => (hasVars(index.value?.vars) ? index.value.vars : NO_VARS))

  const pick = (data: unknown, { except = [] }: PickOptions = {}): string | undefined =>
    index.value?.widgets.find((entry) => !except.includes(entry.id) && definitionMatches(entry, data))?.id

  async function load(id: string): Promise<Definition | undefined> {
    const read = await ready
    const current = index.value ?? read
    const entry = current.widgets.find((widget) => widget.id === id)
    return entry && loadEntry(entry, current)
  }

  async function loadLayouts(): Promise<readonly LayoutDefinition[]> {
    const read = await ready
    return layoutSource.loadLayouts(index.value ?? read)
  }

  async function loadFor(data: unknown, options?: PickOptions): Promise<Definition | undefined> {
    await ready
    const id = pick(data, options)
    return id === undefined ? undefined : load(id)
  }

  // A <Widget> given this kit loads what it needs as it draws: the widget an item matches, and one a Widget block names.
  const library = { load, loadFor }
  const themedKit = computed(() => ({ ...withIcons(withVars(extended.value, vars.value), index.value?.icons), library }))

  // The widgets drawn now are loaded from the next index before it takes over, so nothing goes blank as it does.
  async function adopt(next: LibraryIndex): Promise<boolean> {
    const current = index.value
    if (sameJson(next, current)) return false
    const drawn = new Set(current?.widgets.filter((entry) => loaded.value.has(entry.file)).map((entry) => entry.id))
    await extendFor(next)
    await Promise.all([
      ...next.widgets.filter((entry) => drawn.has(entry.id)).map((entry) => loadEntry(entry, next)),
      ...(layoutSource.wasAsked() ? [layoutSource.loadLayouts(next)] : []),
    ])
    index.value = next
    return true
  }

  async function refresh(): Promise<boolean> {
    await ready
    return adopt(await readIndex())
  }

  // One it can't take (from a newer Curlytail, say) leaves the kept one drawing, and `error` says why.
  if (fromCache)
    Promise.all([fromServer, ready])
      .then(([next]) => adopt(next))
      .catch((why: Error) => (error.value = why))

  const { layouts } = layoutSource
  return { index, error, skipped, failed, definitions, layouts, vars, kit: themedKit, ready, pick, load, loadFor, loadLayouts, refresh }
}
