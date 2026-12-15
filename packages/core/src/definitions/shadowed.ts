import type { Definition, Test } from '../types'

// A condition's key order is the writer's, so it's compared by what it tests.
const testKey = (test: Test): string =>
  typeof test === 'object' && test !== null && 'path' in test ? JSON.stringify([test.path, test.op, test.value]) : JSON.stringify(test)

const takesAllOf = (earlier: Definition, own: ReadonlySet<string>): boolean => (earlier.match ?? []).every((test) => own.has(testKey(test)))

export function shadowedWidgets(definitions: readonly Definition[]): Map<string, Definition> {
  const shadowed = new Map<string, Definition>()
  definitions.forEach((definition, at) => {
    const own = new Set((definition.match ?? []).map(testKey))
    const winner = definitions.slice(0, at).find((earlier) => takesAllOf(earlier, own))
    if (winner) shadowed.set(definition.id, winner)
  })
  return shadowed
}
