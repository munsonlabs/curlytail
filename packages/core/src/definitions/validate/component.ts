import { fitsPropType, isComponent, PROP_ACCEPTS } from '../../components/componentSpec'
import { typeWords } from './typeWords'
import type { ComponentProp, Definition, Problem } from '../../types'
import { NAME_PATTERN, NAME_RULE } from '../names'

const PROP_TYPES = Object.keys(PROP_ACCEPTS)

function propProblem(name: string, declared: ComponentProp): string | undefined {
  if (!NAME_PATTERN.test(name)) return `needs ${NAME_RULE}`
  if (!PROP_TYPES.includes(declared?.type)) return `has an unknown type "${String(declared?.type)}": use ${PROP_TYPES.join(', ')}`
  if (declared.type === 'enum' && !(Array.isArray(declared.options) && declared.options.length)) return 'is an enum, so it needs its options'
  return valueProblem(declared, 'default') ?? valueProblem(declared, 'example')
}

function valueProblem(declared: ComponentProp, field: 'default' | 'example'): string | undefined {
  const value = declared[field]
  if (value == null) return undefined
  if (declared.type === 'action') return `is an action: it can't have ${field === 'default' ? 'a default' : 'an example'}`
  return fitsPropType(declared.type, value, declared.options)
    ? undefined
    : `has ${field === 'default' ? 'a default' : 'an example'} that isn't ${typeWords(declared.type)}`
}

// What only a component has: its props declared well, and no match, state or fetch, which the widgets using it have.
export function componentProblems(definition: Definition): Problem[] {
  if (!isComponent(definition)) return []
  const problems: Problem[] = (['match', 'state', 'fetch'] as const)
    .filter((field) => definition[field] !== undefined)
    .map((field) => ({ message: `A component has no "${field}": the widgets using it do` }))
  for (const [name, declared] of Object.entries(definition.props ?? {})) {
    const problem = propProblem(name, declared)
    if (problem) problems.push({ message: `Prop "${name}" ${problem}` })
  }
  return problems
}
