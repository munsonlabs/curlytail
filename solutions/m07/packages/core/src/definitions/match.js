import { readDataPath, withoutNot } from './paths.js'

/** What a condition can test. `!` before its path negates it. */
export const CONDITION_OPS = ['equals', 'in', 'includes', 'includesAny', 'exists']

/** Whether a condition's `op` tests against a list of values (`in`, `includesAny`), so its value is one. */
export const takesList = (op) => op === 'in' || op === 'includesAny'

function testValue(op, value, expected) {
  if (op === 'equals') return value === expected
  if (op === 'in') return Array.isArray(expected) && expected.includes(value)
  if (op === 'includes') return (Array.isArray(value) || typeof value === 'string') && value.includes(expected)
  // Any of them: a story with any of some tags.
  if (op === 'includesAny')
    return (Array.isArray(value) || typeof value === 'string') && Array.isArray(expected) && expected.some((e) => value.includes(e))
  if (op === 'exists') return value != null
  return false
}

/**
 * A test, wherever an `if` is read (a node's, a variant's rule, a widget's `match`): a path, which holds when its value
 * is truthy (`"story.isSaved"`); a condition on it, `{ path, op, value? }`; or several, as `{ any: [tests] }` (one of
 * them holds) or `{ all: [tests] }` (every one does), nested as deep as they need. `!` before a path negates it.
 */

/** A single test's path: a path's own, or a condition's. */
export const ifPath = (test) => (typeof test === 'string' ? test : test?.path)

/** Whether there's a test at all: a rule with none holds for anything. */
export const hasTest = (test) => test != null && test !== ''

/** Whether a test holds, reading each path with `readValue`. */
export function ifHolds(test, readValue) {
  if (Array.isArray(test?.any)) return test.any.some((one) => ifHolds(one, readValue))
  if (Array.isArray(test?.all)) return test.all.every((one) => ifHolds(one, readValue))
  const path = ifPath(test) ?? ''
  const bare = withoutNot(path)
  const value = readValue(bare)
  const holds = typeof test === 'string' ? !!value : testValue(test.op, value, test.value)
  return bare !== path ? !holds : holds
}

/** Whether every test in a list holds (a widget's `match`): with none, always. */
export const allHold = (tests, readValue) => (tests ?? []).every((test) => ifHolds(test, readValue))

/** Reads an item's own data by path, as `match` does: no kit, no sources, the data as it came. */
export const dataReader = (data) => (path) => readDataPath(data, path)

/** Whether a test holds for the raw data. */
export function conditionHolds(condition, data) {
  return ifHolds(condition, dataReader(data))
}

/** Whether every test in a definition's `match` holds for the data. */
export function definitionMatches(definition, data) {
  return allHold(definition.match, dataReader(data))
}

/** The first definition whose `match` holds for the data. */
export function matchDefinition(data, definitions) {
  return definitions.find((d) => definitionMatches(d, data))
}
