import type { Condition, ConditionOp, Test, ValueType } from '@curlytail/core'

export interface Rule {
  path: string
  op: ConditionOp
  text: string
  negate: boolean
}

export interface RulePath {
  path: string
  type: ValueType
}

export const OP_LABELS: Record<ConditionOp, string> = {
  equals: 'is',
  in: 'is one of',
  includes: 'contains',
  includesAny: 'contains any of',
  exists: 'is set',
}
export const NOT_LABELS: Record<ConditionOp, string> = {
  equals: 'is not',
  in: 'is not one of',
  includes: 'doesn’t contain',
  includesAny: 'contains none of',
  exists: 'isn’t set',
}

const OPS_BY_TYPE: Partial<Record<ValueType, ConditionOp[]>> = {
  list: ['includes', 'includesAny', 'exists'],
  boolean: ['equals', 'exists'],
  object: ['exists'],
  string: ['equals', 'in', 'exists'],
  number: ['equals', 'in', 'exists'],
}

export const opsFor = (type: ValueType | undefined): ConditionOp[] =>
  (type && OPS_BY_TYPE[type]) || ['equals', 'in', 'includes', 'includesAny', 'exists']

export const typeOf = (value: unknown): ValueType =>
  Array.isArray(value)
    ? 'list'
    : value === null
      ? 'any'
      : typeof value === 'object'
        ? 'object'
        : ((['string', 'number', 'boolean'].find((type) => type === typeof value) as ValueType | undefined) ?? 'any')

export function samplePaths(samples: readonly unknown[], depth = 4): RulePath[] {
  const found = new Map<string, ValueType>()
  const walk = (value: unknown, prefix: string, level: number) => {
    if (!value || typeof value !== 'object' || Array.isArray(value) || level >= depth) return
    for (const [key, child] of Object.entries(value)) {
      const path = prefix ? `${prefix}.${key}` : key
      if (!found.has(path) || found.get(path) === 'any') found.set(path, typeOf(child))
      walk(child, path, level + 1)
    }
  }
  samples.forEach((sample) => walk(sample, '', 0))
  return [...found].map(([path, type]) => ({ path, type })).sort((one, other) => one.path.localeCompare(other.path))
}

const takesList = (op: ConditionOp) => op === 'in' || op === 'includesAny'

function readScalar(text: string): unknown {
  const trimmed = text.trim()
  return /^(-?\d+(\.\d+)?|true|false|null)$/.test(trimmed) ? JSON.parse(trimmed) : trimmed
}

function readValue(text: string, op: ConditionOp): unknown {
  if (op === 'exists') return undefined
  return takesList(op)
    ? text
        .split(',')
        .map(readScalar)
        .filter((each) => each !== '')
    : readScalar(text)
}

export const valueText = (value: unknown): string =>
  value === undefined ? '' : Array.isArray(value) ? value.map(valueText).join(', ') : typeof value === 'string' ? value : JSON.stringify(value)

export function ruleOf(test: Test | undefined): Rule | undefined {
  if (!test || (typeof test === 'object' && !('path' in test))) return undefined
  const raw = typeof test === 'string' ? test : test.path
  return {
    path: raw.replace(/^!/, ''),
    negate: raw.startsWith('!'),
    op: typeof test === 'string' ? 'exists' : test.op,
    text: typeof test === 'string' ? '' : valueText(test.value),
  }
}

export function testOf({ path, negate, op, text }: Rule): Condition | undefined {
  if (!path.trim()) return undefined
  const value = readValue(text, op)
  return { path: `${negate ? '!' : ''}${path.trim()}`, op, ...(value !== undefined && { value }) }
}

export const rulesOf = (match: readonly Test[] | undefined): Rule[] => (match ?? []).flatMap((test) => ruleOf(test) ?? [])
export const matchOf = (rules: readonly Rule[]): Condition[] => rules.flatMap((rule) => testOf(rule) ?? [])

export const emptyRule = (): Rule => ({ path: '', op: 'equals', text: '', negate: false })

export const anyTests = (test: Test | undefined): Test[] =>
  test === undefined || test === '' ? [] : typeof test === 'object' && 'any' in test ? test.any : [test]

// One test is the rule as it always was, several `{ any }`, none no rule.
export function testsWith(tests: readonly Test[], at: number, test: Test | undefined): Test | undefined {
  const kept = [...tests.slice(0, at), ...(test === undefined ? [] : [test]), ...tests.slice(at + 1)]
  return kept.length > 1 ? { any: kept } : kept[0]
}
