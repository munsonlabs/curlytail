import { shallowRef } from 'vue'
import { readDefinition } from '../definitions/read'
import { hasErrors, validateDefinition } from '../definitions/validate'
import type { Definition, IndexEntry, Kit, SkippedWidget } from '../types'
import { errorsOnly } from './library'

interface EntryLoaderOptions {
  kit: Kit
  base: URL
  readJson: (url: URL) => Promise<unknown>
}

export function entryLoader({ kit, base, readJson }: EntryLoaderOptions) {
  // By file: a file never changes, so a widget loaded once is loaded for good.
  const loaded = shallowRef(new Map<string, Definition>())
  const skipped = shallowRef<readonly SkippedWidget[]>([])
  const pending = new Map<string, Promise<Definition | undefined>>()

  const definitionOf = async (entry: IndexEntry): Promise<unknown> =>
    typeof entry.definition === 'object' && entry.definition !== null ? entry.definition : readJson(new URL(entry.file, base))

  function take(entry: IndexEntry, given: unknown): Definition | undefined {
    const definition = readDefinition(kit, given as Definition).definition
    const issues = validateDefinition(kit, definition)
    if (hasErrors(issues)) {
      skipped.value = [...skipped.value, { id: entry.id, ...(entry.name ? { name: entry.name } : {}), issues: errorsOnly(issues) }]
      return undefined
    }
    loaded.value = new Map(loaded.value).set(entry.file, definition as Definition)
    return definition as Definition
  }

  function loadEntry(entry: IndexEntry): Promise<Definition | undefined> {
    const asked = pending.get(entry.file)
    if (asked) return asked
    const request = definitionOf(entry).then((definition) => take(entry, definition))
    // Forgotten when it fails, so a later ask can try again.
    request.catch(() => pending.delete(entry.file))
    pending.set(entry.file, request)
    return request
  }

  return { loaded, skipped, loadEntry }
}
