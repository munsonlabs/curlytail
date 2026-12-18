import type { TreeNode } from '../../types'
import { isStateProperty, STATE_LABELS, STATE_PROPERTIES, STATES } from '../states'
import type { StateName } from '../states'
import { isStyleValue } from '../styles'
import type { TypeOf } from '../valuesInScope'
import { ifProblems } from './conditions'
import { outOfScope } from './outOfScope'
import { article } from './props'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

// An empty value is one still being written: it does nothing yet, so isn't wrong.
const isWritten = (value: unknown): boolean => value !== '' && !isStyleValue(value)

function ownStyleProblems(style: unknown): string[] {
  if (style === undefined) return []
  if (!isRecord(style)) return ['"style" maps CSS properties to values']
  return Object.entries(style)
    .filter(([, value]) => isWritten(value))
    .map(([property]) => `Style ${property} isn't a style value`)
}

function stateProblems(state: StateName, styles: unknown): string[] {
  if (styles === undefined) return []
  if (!isRecord(styles)) return [`"${state}" maps CSS properties to values`]
  const label = STATE_LABELS[state]
  return Object.entries(styles).flatMap(([property, value]) => {
    if (!isStateProperty(property)) return [`${label} can't change "${property}": only ${STATE_PROPERTIES.join(', ')}`]
    return isWritten(value) ? [`${label} ${property} isn't a style value`] : []
  })
}

function ruleProblems(rule: unknown, number: number, typeOf: TypeOf): string[] {
  if (!isRecord(rule)) return [`styleWhen ${number} is { "if", "style" }`]
  const problems: string[] = []
  if (!rule.if) problems.push(`styleWhen ${number} needs an "if"`)
  if (!isRecord(rule.style)) problems.push(`styleWhen ${number} needs a "style" of CSS properties`)
  if (rule.if) problems.push(...ifProblems(rule.if, 'condition', typeOf).map((problem) => `styleWhen: ${problem}`))
  return problems
}

function styleWhenProblems(rules: unknown, typeOf: TypeOf): string[] {
  if (rules === undefined) return []
  if (!Array.isArray(rules)) return ['"styleWhen" is a list of { "if", "style" }']
  return rules.flatMap((rule, index) => ruleProblems(rule, index + 1, typeOf))
}

function bindStyleProblems(bound: unknown, typeOf: TypeOf): string[] {
  if (bound === undefined) return []
  if (!isRecord(bound)) return ['"bindStyle" maps CSS properties to value paths']
  return Object.entries(bound).flatMap(([property, path]) => {
    if (typeof path !== 'string' || !path) return [`Style ${property} is bound to a value path`]
    const type = typeOf(path)
    if (!type) return [outOfScope(path)]
    return type === 'string' || type === 'number' || type === 'any' ? [] : [`Style ${property} can't take ${article(type)} ${type} ("${path}")`]
  })
}

export function styleProblems(node: TreeNode, typeOf: TypeOf): string[] {
  return [
    ...ownStyleProblems(node.style),
    ...bindStyleProblems(node.bindStyle, typeOf),
    ...styleWhenProblems(node.styleWhen, typeOf),
    ...STATES.flatMap((state) => stateProblems(state, node[state])),
  ]
}
