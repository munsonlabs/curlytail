import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import type { Definition } from '@curlytail/core'
import type { Step, StepChange } from '../../src/types'
// Curlytail's own steps are checked here, and no entry exports them: they're core's own.
import { DEFINITION_STEPS, FIRST_DEFINITION_VERSION } from '../../src/formats/definitionSteps'
import { DEFINITION_VERSION, upgradeDefinition } from '../../src/formats/definitions'
import { upgradeThrough } from '../../src/formats/steps'

type Json = Record<string, unknown>

function changeProblem(change: Partial<StepChange> | undefined): string | undefined {
  if (typeof change?.upgrade !== 'function') return 'a change is code: { upgrade: (value) => value, describe }'
  if (typeof change.describe !== 'string' || !change.describe) return 'a change says what it changes (describe)'
  return undefined
}

function stepProblems(steps: readonly Step[], first: number): string[] {
  const problems: string[] = []
  let at = first
  for (const step of steps) {
    if (step.from !== at || step.to !== at + 1)
      problems.push(`A step goes from ${step.from} to ${step.to}, where the next is from ${at} to ${at + 1}`)
    if (!Array.isArray(step.changes) || !step.changes.length) problems.push(`The step from ${step.from} has no changes`)
    for (const change of step.changes ?? []) {
      const problem = changeProblem(change)
      if (problem) problems.push(`The step from ${step.from}: ${problem}`)
    }
    at = step.to
  }
  return problems
}

const renameKey =
  (from: string, to: string) =>
  ({ [from]: value, ...rest }: Json) => ({ ...rest, [to]: value })

const steps: Step[] = [
  { from: 1, to: 2, changes: [{ describe: 'A title is a name', upgrade: renameKey('title', 'name') }] },
  { from: 2, to: 3, changes: [{ describe: 'A name is a label', upgrade: renameKey('name', 'label') }] },
]

function frozen<Value>(value: Value): Value {
  if (typeof value === 'object' && value !== null) for (const inner of Object.values(value)) frozen(inner)
  return Object.freeze(value)
}

const fixtures: Record<string, Definition> = Object.fromEntries(
  Object.entries(import.meta.glob<Definition>('./fixtures/*.json', { eager: true, import: 'default' })).map(([path, value]) => [
    path.replace(/^\.\/fixtures\/|\.json$/g, ''),
    value,
  ]),
)

const products = createKit({
  sources: [{ id: 'product', fields: { title: { type: 'string' }, price: { type: 'string' } }, setup: ({ data }) => data.value }],
})

const fixture = (name: string): Definition => structuredClone(fixtures[name]!)

describe('a format’s steps', () => {
  it('bring a value up one step at a time, saying what each changed, and never change what they’re given', () => {
    const old = frozen({ version: 1, title: 'Card', root: { id: 'card' } })
    expect(upgradeThrough(old, steps, 3, 'widget')).toEqual({
      value: { version: 3, label: 'Card', root: { id: 'card' } },
      changes: ['A title is a name', 'A name is a label'],
    })
  })

  it('bring a value up only as far as it’s asked to', () => {
    expect(upgradeThrough({ version: 1, title: 'Card' }, steps, 3, 'widget', { to: 2 }).value).toEqual({ version: 2, name: 'Card' })
  })

  it('give a current value back as it is', () => {
    const current = { version: 3, label: 'Card' }
    expect(upgradeThrough(current, steps, 3, 'widget').value).toBe(current)
  })

  it('leave a newer value alone, and one with no way up, saying why', () => {
    const newer = { version: 4 }
    expect(upgradeThrough(newer, steps, 3, 'widget')).toEqual({
      value: newer,
      changes: [],
      problem: 'This widget is version 4, newer than this Curlytail reads (3)',
    })
    expect(upgradeThrough({ version: 0 }, steps, 3, 'widget').problem).toBe('This widget is version 0, and nothing brings it up to 3')
  })

  it('are checked: each from where the last left off, going up by one, each change code saying what it changes', () => {
    expect(stepProblems(steps, 1)).toEqual([])
    expect(stepProblems([steps[1]!], 1)).toEqual(['A step goes from 2 to 3, where the next is from 1 to 2'])
    expect(stepProblems([{ from: 1, to: 2, changes: [] }], 1)).toEqual(['The step from 1 has no changes'])
    const notCode = { describe: 'Nothing', upgrade: 'yes' } as unknown as Step['changes'][number]
    expect(stepProblems([{ from: 1, to: 2, changes: [notCode] }], 1)).toEqual([
      'The step from 1: a change is code: { upgrade: (value) => value, describe }',
    ])
    expect(stepProblems([{ from: 1, to: 2, changes: [{ describe: '', upgrade: (value) => value }] }], 1)).toEqual([
      'The step from 1: a change says what it changes (describe)',
    ])
  })
})

describe('a widget’s format', () => {
  it('has steps that go up from where it began', () => {
    expect(stepProblems(DEFINITION_STEPS, FIRST_DEFINITION_VERSION)).toEqual([])
  })

  it('has a fixture of both sides of every step, the older brought up to the newer', () => {
    for (const step of DEFINITION_STEPS) {
      const [before, after] = [`definition-v${step.from}`, `definition-v${step.to}`]
      expect(fixtures[before], `test/formats/fixtures/${before}.json`).toBeDefined()
      expect(fixtures[after], `test/formats/fixtures/${after}.json`).toBeDefined()
      expect(upgradeDefinition(frozen(fixture(before))).value).toEqual(upgradeDefinition(fixture(after)).value)
    }
  })

  it('reads its own current version as it is: a fixture of it draws', () => {
    const definition = fixture(`definition-v${DEFINITION_VERSION}`)
    expect(upgradeDefinition(definition).value).toBe(definition)
    expect(hasErrors(validateDefinition(products, definition))).toBe(false)
  })
})
