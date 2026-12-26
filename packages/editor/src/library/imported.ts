import type { Definition, Kit } from '@curlytail/core'
import type { Admitted } from '@curlytail/core/editing'
import { admit } from '@curlytail/core/editing'

export interface Imported {
  admitted: Admitted[]
  error?: string
}

export function readImport(kit: Kit, text: string, library: readonly Definition[]): Imported | undefined {
  if (!text.trim()) return undefined
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (error) {
    return { admitted: [], error: (error as SyntaxError).message }
  }
  const admitted = (Array.isArray(value) ? value : [value]).map((each) => admit(kit, each, { definitions: library }))
  const notWidget = admitted.find((each) => !each.definition?.root)
  if (notWidget) return { admitted: [], error: notWidget.problems[0]?.message ?? 'Not a widget' }
  return { admitted }
}

export function withImported(library: readonly Definition[], imported: readonly Definition[]): Definition[] {
  const byId = new Map(imported.map((definition) => [definition.id, definition]))
  const replaced = library.map((definition) => byId.get(definition.id) ?? definition)
  return [...replaced, ...imported.filter((definition) => !library.some((each) => each.id === definition.id))]
}
