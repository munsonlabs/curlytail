import type { ReadOptions, Step, StepChange, Upgraded } from '../types'

export const versionAfter = (steps: readonly Step[], first: number): number => steps.at(-1)?.to ?? first

function runChanges<Value>(value: Value, changes: readonly StepChange[]): Upgraded<Value> {
  const made: string[] = []
  let next = value
  for (const change of changes) {
    const changed = change.upgrade(next) ?? next
    if (changed !== next) made.push(change.describe)
    next = changed
  }
  return { value: next, changes: made }
}

const versionOf = (value: unknown): unknown => (typeof value === 'object' && value !== null ? (value as { version?: unknown }).version : undefined)

// Left as it is when it can't be brought up, for validation to refuse: a guess could draw it wrong.
export function upgradeThrough<Value>(
  value: Value,
  steps: readonly Step[],
  current: number,
  what: string,
  { to = current }: ReadOptions = {},
): Upgraded<Value> {
  const version = versionOf(value)
  if (typeof version !== 'number' || version === to) return { value, changes: [] }
  if (version > current) return { value, changes: [], problem: `This ${what} is version ${version}, newer than this Curlytail reads (${current})` }
  if (version > to) return { value, changes: [] }
  if (!steps.some((step) => step.from === version))
    return { value, changes: [], problem: `This ${what} is version ${version}, and nothing brings it up to ${to}` }
  const behind = steps.filter((step) => step.from >= version && step.to <= to).flatMap((step) => step.changes)
  const brought = runChanges(value, behind)
  return { value: { ...brought.value, version: to }, changes: brought.changes }
}

export const versionProblem = (what: string, version: unknown, current: number): string =>
  typeof version === 'number' && version > current
    ? `Made with a newer Curlytail (${what} version ${version}): this one reads up to version ${current}`
    : `Unsupported ${what} version ${String(version)}, expected ${current}`
