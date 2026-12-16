import type { Definition, Test } from '@curlytail/core'

type Data = Record<string, unknown>

function setPath(data: Data, path: string, value: unknown) {
  const keys = path.split('.')
  const last = keys.pop()!
  let at = data
  for (const key of keys) at = (at[key] ??= {}) as Data
  at[last] = value
}

function fill(data: Data, test: Test) {
  if (typeof test === 'string') return test.startsWith('!') ? undefined : setPath(data, test, 'Sample')
  if (!test || typeof test !== 'object') return
  if ('all' in test) return test.all.forEach((each) => fill(data, each))
  if ('any' in test) return test.any[0] && fill(data, test.any[0])
  const { path, op, value } = test
  if (op === 'equals') setPath(data, path, value)
  else if (op === 'in') setPath(data, path, Array.isArray(value) ? value[0] : value)
  else if (op === 'includes') setPath(data, path, [value])
  else if (op === 'includesAny') setPath(data, path, Array.isArray(value) ? [value[0]] : [value])
  else setPath(data, path, 'Sample')
}

export function sampleFromMatch(definition: Definition): Data {
  const data: Data = {}
  for (const test of definition.match ?? []) fill(data, test)
  return data
}
