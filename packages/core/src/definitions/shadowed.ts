import { isComponent } from '../components/componentSpec'
import type { Definition, Test } from '../types'

// A condition's key order is the writer's, so it's compared by what it tests.
const testKey = (test: Test): string =>
  typeof test === 'object' && test !== null && 'path' in test ? JSON.stringify([test.path, test.op, test.value]) : JSON.stringify(test)

interface Matched {
  id: string
  match?: Test[]
}

const takesAllOf = (earlier: Matched, own: ReadonlySet<string>): boolean => (earlier.match ?? []).every((test) => own.has(testKey(test)))

export function shadowedBy<Entry extends Matched>(entries: readonly Entry[]): Map<string, Entry> {
  const shadowed = new Map<string, Entry>()
  entries.forEach((entry, at) => {
    const own = new Set((entry.match ?? []).map(testKey))
    const winner = entries.slice(0, at).find((earlier) => takesAllOf(earlier, own))
    if (winner) shadowed.set(entry.id, winner)
  })
  return shadowed
}

// A component is never picked for data, so it shadows nothing.
export const shadowedWidgets = (definitions: readonly Definition[]): Map<string, Definition> =>
  shadowedBy(definitions.filter((definition) => !isComponent(definition)))
