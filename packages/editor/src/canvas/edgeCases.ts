import type { Definition } from '@curlytail/core'

export interface EdgeCase {
  key: string
  label: string
  icon: string
  data: unknown
}

type Data = Record<string, unknown>

// A link (`https://…`) or a date (`2026-11-06…`) has a shape to keep, so it isn't lengthened as words are.
const isWords = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== '' && !/^[a-z]+:\/\//i.test(value) && !/^\d{4}-\d{2}-\d{2}/.test(value)

// What the match tests, and the id, are kept as they are, so the widget still draws it.
function keptKeys(definition: Definition | undefined): Set<string> {
  const keys = new Set(['id'])
  for (const test of definition?.match ?? []) {
    const path = typeof test === 'string' ? test : (test as { path?: unknown } | null)?.path
    if (typeof path === 'string') keys.add(path.replace(/^!/, '').split('.')[0]!)
  }
  return keys
}

function mapDeep(value: unknown, change: (leaf: unknown) => unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => mapDeep(item, change))
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapDeep(item, change)]))
  return change(value)
}

const eachKey = (sample: Data, kept: Set<string>, change: (value: unknown) => unknown): Data =>
  Object.fromEntries(Object.entries(sample).map(([key, value]) => [key, kept.has(key) ? value : change(value)]))

const CASES = [
  { key: 'as-is', label: 'As it is', icon: 'i-lucide-database' },
  { key: 'long', label: 'Long text', icon: 'i-lucide-text' },
  { key: 'sparse', label: 'Fields missing', icon: 'i-lucide-square-dashed' },
  { key: 'empty-lists', label: 'Empty lists', icon: 'i-lucide-list-x' },
]

export function edgeCases(sample: unknown, definition: Definition | undefined): EdgeCase[] {
  if (!sample || typeof sample !== 'object' || Array.isArray(sample)) return []
  const data = sample as Data
  const kept = keptKeys(definition)
  const bent: Record<string, unknown> = {
    'as-is': data,
    long: eachKey(data, kept, (value) => mapDeep(value, (leaf) => (isWords(leaf) ? `${leaf} ${leaf} ${leaf}` : leaf))),
    sparse: Object.fromEntries(Object.entries(data).filter(([key]) => kept.has(key))),
    'empty-lists': eachKey(data, kept, (value) => (Array.isArray(value) ? [] : value)),
  }
  const unchanged = (value: unknown) => JSON.stringify(value) === JSON.stringify(data)
  return CASES.filter((each) => each.key === 'as-is' || !unchanged(bent[each.key])).map((each) => ({ ...each, data: bent[each.key] }))
}
