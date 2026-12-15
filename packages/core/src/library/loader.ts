import { computed, shallowRef } from 'vue'
import { definitionMatches } from '../definitions/match'
import { withVars } from '../theme/withVars'
import type { Definition, FetchFile, Kit, LibraryIndex, LibraryLoader, LibraryLoaderOptions, TokenValues } from '../types'
import { entryLoader } from './entryLoader'
import { hasVars } from './format'
import { indexSource } from './indexSource'

const NO_VARS: TokenValues = Object.freeze({})

const browserFetch: FetchFile = (url, init) => fetch(url, init)

export function createLibraryLoader(kit: Kit, indexUrl: string | URL, options: LibraryLoaderOptions = {}): LibraryLoader {
  const base = new URL(indexUrl, globalThis.location?.href)
  const { readJson, readIndex } = indexSource(base, options.fetch ?? browserFetch)
  const { loaded, skipped, loadEntry } = entryLoader({ kit, base, readJson })
  const index = shallowRef<LibraryIndex>()
  const error = shallowRef<Error>()

  const ready = readIndex().then((read) => (index.value = read))
  ready.catch((why: Error) => (error.value = why))

  const definitions = computed(() =>
    (index.value?.widgets ?? []).map((entry) => loaded.value.get(entry.file)).filter((found): found is Definition => !!found),
  )
  const vars = computed(() => (hasVars(index.value?.vars) ? index.value.vars : NO_VARS))
  const themedKit = computed(() => withVars(kit, vars.value))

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

  return { index, error, skipped, definitions, vars, kit: themedKit, ready, pick, load, loadFor }
}
