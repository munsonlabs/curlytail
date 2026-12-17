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

/** What's wrong with a condition's `op` and `value`, in words to follow its path, or nothing. */
export function testIssue(op, value) {
  if (!CONDITION_OPS.includes(op)) return `has an unknown test "${String(op)}"`
  if (takesList(op) && !Array.isArray(value)) return 'needs a list of values'
  if ((op === 'equals' || op === 'includes') && value === undefined) return 'needs a value'
  return undefined
}

/** Several tests, any or all of them: `{ any: [...] }` or `{ all: [...] }`. */
const groupOf = (test) => (test && typeof test === 'object' && !Array.isArray(test) ? (test.any ?? test.all) : undefined)

/** Each single test in a test (a path or a condition), through any `any` and `all`: what reads a path. */
export function singleTests(test) {
  if (!hasTest(test)) return []
  const group = groupOf(test)
  return Array.isArray(group) ? group.flatMap(singleTests) : [test]
}

/** What's wrong with a test's shape, in a sentence, or nothing: a list alone, or a group with nothing in it. */
export function testShapeIssue(test) {
  if (Array.isArray(test)) return 'Several tests are { "any": [...] } or { "all": [...] }, not a list alone'
  const group = groupOf(test)
  if (group === undefined) return undefined
  if (test.any && test.all) return 'A test is { "any": [...] } or { "all": [...] }, not both'
  if (!Array.isArray(group) || !group.length) return '"any" and "all" are lists of tests, with at least one'
  for (const one of group) {
    const issue = testShapeIssue(one)
    if (issue) return issue
  }
  return undefined
}

/** What's wrong with a widget's `match`: a list of conditions, each on a path, with a test it knows. */
export function validateMatch(definition) {
  if (definition.match === undefined) return []
  if (!Array.isArray(definition.match)) return [{ message: '"match" must be a list of conditions' }]
  const issues = []
  definition.match.forEach((condition, i) => {
    const at = (message) => issues.push({ message: `Condition ${i + 1} ${message}` })
    if (typeof condition === 'string') return
    const shape = testShapeIssue(condition)
    if (shape) return issues.push({ message: `Condition ${i + 1}: ${shape}` })
    for (const one of singleTests(condition)) {
      if (typeof one === 'string') continue
      if (typeof one?.path !== 'string' || !withoutNot(one.path)) return at('needs a path')
      const issue = testIssue(one.op, one.value)
      if (issue) return at(issue)
    }
  })
  return issues
}
