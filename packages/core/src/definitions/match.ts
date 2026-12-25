import { isComponent } from '../components/componentSpec'
import type { AllTest, AnyTest, ConditionOp, Definition, Test, ValueReader } from '../types'
import { isRecord } from './isRecord'
import { readDataPath, withoutNot } from './paths'

export const CONDITION_OPS: readonly ConditionOp[] = ['equals', 'in', 'includes', 'includesAny', 'exists']

export const takesList = (op: ConditionOp): boolean => op === 'in' || op === 'includesAny'

function contains(value: unknown, one: unknown): boolean {
  if (typeof value === 'string') return typeof one === 'string' && value.includes(one)
  return Array.isArray(value) && value.includes(one)
}

// A test comes from JSON someone wrote, so each op checks the shapes it's given rather than trusting them.
function testValue(op: ConditionOp, value: unknown, expected: unknown): boolean {
  if (op === 'equals') return value === expected
  if (op === 'in') return Array.isArray(expected) && expected.includes(value)
  if (op === 'includes') return contains(value, expected)
  if (op === 'includesAny') return Array.isArray(expected) && expected.some((one) => contains(value, one))
  if (op === 'exists') return value != null
  return false
}

const isAny = (test: Test): test is AnyTest => isRecord(test) && Array.isArray(test.any)
const isAll = (test: Test): test is AllTest => isRecord(test) && Array.isArray(test.all)

const pathOf = (test: Test): string | undefined =>
  typeof test === 'string' ? test : isRecord(test) && typeof test.path === 'string' ? test.path : undefined

export const hasTest = (test: Test | undefined): test is Test => test != null && test !== ''

export function testPaths(test: Test | undefined): string[] {
  if (!hasTest(test)) return []
  if (isAny(test)) return test.any.flatMap(testPaths)
  if (isAll(test)) return test.all.flatMap(testPaths)
  const path = pathOf(test)
  return path === undefined ? [] : [withoutNot(path)]
}

export function ifHolds(test: Test, read: ValueReader): boolean {
  if (isAny(test)) return test.any.some((one) => ifHolds(one, read))
  if (isAll(test)) return test.all.every((one) => ifHolds(one, read))
  const path = pathOf(test)
  if (path === undefined) return false
  const bare = withoutNot(path)
  const value = read(bare)
  const holds = typeof test === 'string' ? !!value : isRecord(test) && testValue(test.op as ConditionOp, value, test.value)
  return bare === path ? holds : !holds
}

// No tests hold for anything; tests that aren't a list, as a broken file's might be, hold for nothing.
export const allHold = (tests: readonly Test[] | undefined, read: ValueReader): boolean =>
  tests == null || (Array.isArray(tests) && tests.every((test) => ifHolds(test, read)))

export const dataReader =
  (data: unknown): ValueReader =>
  (path) =>
    readDataPath(data, path)

const definitionMatches = (definition: Pick<Definition, 'match'>, data: unknown): boolean => allHold(definition.match, dataReader(data))

export const matchDefinition = <Matched extends Pick<Definition, 'match' | 'kind'>>(
  data: unknown,
  definitions: readonly Matched[],
): Matched | undefined => definitions.find((definition) => !isComponent(definition) && definitionMatches(definition, data))
