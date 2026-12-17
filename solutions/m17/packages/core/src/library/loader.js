import { computed, shallowRef } from 'vue'
import { definitionMatches } from '../definitions/match.js'
import { readDefinition } from '../definitions/read.js'
import { hasErrors, validateDefinition } from '../definitions/validate.js'
import { withVars } from '../theme/tokens.js'
import { hasVars, INDEX_FORMAT, INDEX_VERSION, LibraryError } from './format.js'

/** `value` when it's an index this version of Curlytail reads, else a throw saying why. */
function asIndex(value) {
  if (value?.format !== INDEX_FORMAT || !Array.isArray(value.widgets)) throw new LibraryError('Not a library index')
  if (Number(value.version) > INDEX_VERSION)
    throw new LibraryError(`Index version ${String(value.version)} is newer than this version of Curlytail understands (${INDEX_VERSION})`)
  return value
}

const NO_VARS = {}

/**
 * Loads a published library a widget at a time: the index first, then only the widgets the data needs, each once. A
 * widget that doesn't draw with the kit is skipped, with why, never drawn. `options.fetch` reads a file (the browser's
 * `fetch` unless it's given).
 *
 * `index` and `error` say how reading the index went; `definitions` are the widgets loaded so far, in the index's
 * order, for `<Widget :definitions>`; `kit` is the kit with the library's own look; `pick(data)` names the widget for
 * some data from the index alone; `load(id)` and `loadFor(data)` load one, answering its definition.
 */
export function createLibraryLoader(kit, indexUrl, options = {}) {
  const fetchFile = options.fetch ?? globalThis.fetch
  const base = new URL(indexUrl, globalThis.location?.href)
  const index = shallowRef()
  const error = shallowRef()
  // By file: a file never changes, so a widget loaded once is loaded for good.
  const loaded = shallowRef(new Map())
  const skipped = shallowRef([])
  const pending = new Map()

  async function readJson(url) {
    const response = await fetchFile(url)
    if (!response.ok) throw new LibraryError(`${url.pathname} answered ${response.status}`)
    return response.json()
  }

  const ready = readJson(base).then((value) => (index.value = asIndex(value)))
  ready.catch((why) => (error.value = why))

  const definitions = computed(() =>
    (index.value?.widgets ?? [])
      .map((entry) => loaded.value.get(entry.file))
      .filter(Boolean),
  )
  const vars = computed(() => (hasVars(index.value?.vars) ? index.value.vars : NO_VARS))
  const themedKit = computed(() => withVars(kit, vars.value))

  /** Keeps a definition that draws with the kit; one that doesn't is skipped, with why. */
  function take(entry, definition) {
    const issues = validateDefinition(kit, definition)
    if (hasErrors(issues)) {
      skipped.value = [...skipped.value, { id: entry.id, issues: issues.filter((i) => i.severity !== 'warning') }]
      return undefined
    }
    loaded.value = new Map(loaded.value).set(entry.file, definition)
    return definition
  }

  /** An entry's definition, asked for once however often it's wanted. */
  function loadEntry(entry) {
    if (!pending.has(entry.file)) {
      // As this Curlytail and kit read it: one published before a format step or a rename is brought up.
      const request = readJson(new URL(entry.file, base)).then((definition) => take(entry, readDefinition(kit, definition).definition))
      // Forgotten when it fails, so a later request can try again.
      request.catch(() => pending.delete(entry.file))
      pending.set(entry.file, request)
    }
    return pending.get(entry.file)
  }

  /** The id of the first widget whose `match`, in the index, holds for the data: nothing's loaded to know it. */
  const pick = (data) => index.value?.widgets.find((entry) => definitionMatches(entry, data))?.id

  async function load(id) {
    await ready
    const entry = index.value.widgets.find((w) => w.id === id)
    return entry ? loadEntry(entry) : undefined
  }

  async function loadFor(data) {
    await ready
    const id = pick(data)
    return id ? load(id) : undefined
  }

  return { index, error, skipped, definitions, vars, kit: themedKit, ready, pick, load, loadFor }
}
