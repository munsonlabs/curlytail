import { computed, shallowRef } from 'vue'
import { definitionMatches } from '../definitions/match'
import { withVars } from '../theme/withVars'
import type { Definition, ExtensionFailure, FetchFile, Kit, LibraryIndex, LibraryLoader, LibraryLoaderOptions, TokenValues } from '../types'
import { entryLoader } from './entryLoader'
import { hasVars } from './format'
import { indexSource } from './indexSource'

const NO_VARS: TokenValues = Object.freeze({})

const browserFetch: FetchFile = (url, init) => fetch(url, init)

export function createLibraryLoader(kit: Kit, indexUrl: string | URL, options: LibraryLoaderOptions = {}): LibraryLoader {
  const base = new URL(indexUrl, globalThis.location?.href)
  const { readJson, readIndex } = indexSource(base, options.fetch ?? browserFetch)
  const extended = shallowRef(kit)
  const failed = shallowRef<readonly ExtensionFailure[]>([])
  const { loaded, skipped, loadEntry } = entryLoader({ kit: () => extended.value, base, readJson })
  const index = shallowRef<LibraryIndex>()
  const error = shallowRef<Error>()

  // Only a library that names extensions loads what adds them, and its widgets are checked against the kit they make.
  async function extendFor(read: LibraryIndex): Promise<void> {
    if (!read.extensions?.length) return
    const { withExtensions } = await import('../extensions/withExtensions')
    const result = await withExtensions(kit, read.extensions, { base, load: options.loadExtension })
    extended.value = result.kit
    failed.value = result.failed
  }

  const ready = readIndex().then(async (read) => {
    await extendFor(read)
    return (index.value = read)
  })
  ready.catch((why: Error) => (error.value = why))

  const definitions = computed(() =>
    (index.value?.widgets ?? []).map((entry) => loaded.value.get(entry.file)).filter((found): found is Definition => !!found),
  )
  const vars = computed(() => (hasVars(index.value?.vars) ? index.value.vars : NO_VARS))
  const themedKit = computed(() => withVars(extended.value, vars.value))

  const pick = (data: unknown): string | undefined => index.value?.widgets.find((entry) => definitionMatches(entry, data))?.id

  async function load(id: string): Promise<Definition | undefined> {
    const { widgets } = await ready
    const entry = widgets.find((widget) => widget.id === id)
    return entry && loadEntry(entry)
  }

  async function loadFor(data: unknown): Promise<Definition | undefined> {
    await ready
    const id = pick(data)
    return id === undefined ? undefined : load(id)
  }

  return { index, error, skipped, failed, definitions, vars, kit: themedKit, ready, pick, load, loadFor }
}
