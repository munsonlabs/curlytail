import { isRecord } from '../isRecord'
import type { Definition, Problem } from '../../types'
import { isComponent } from '../../components/componentSpec'
import { NAME_PATTERN, NAME_RULE, STATE_TOGGLE } from '../names'

const STARTS_AS = ['boolean', 'number', 'string']

function stateValueProblem(name: string, value: unknown): string | undefined {
  if (name === STATE_TOGGLE) return `State can't be called "${STATE_TOGGLE}": it names the actions that flip one`
  if (!NAME_PATTERN.test(name)) return `State "${name}" needs ${NAME_RULE}`
  if (!STARTS_AS.includes(typeof value)) return `State "${name}" starts as true or false, a number or text`
  return undefined
}

// A component's state is the widget's using it, so only that it has one is said (`component.ts`).
export function widgetStateProblems(definition: Definition): Problem[] {
  const { state } = definition
  if (state === undefined || isComponent(definition)) return []
  if (!isRecord(state)) return [{ message: '"state" is an object of starting values, by name' }]
  return Object.entries(state).flatMap(([name, value]) => {
    const message = stateValueProblem(name, value)
    return message ? [{ message }] : []
  })
}
