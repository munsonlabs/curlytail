import type { TreeNode } from '../../types'
import { isStateProperty, STATE_LABELS, STATE_PROPERTIES, STATES } from '../states'
import type { StateName } from '../states'
import { isStyleValue } from '../styles'
import type { TypeOf } from '../valuesInScope'
import { ifProblems } from './conditions'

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

function stateStyleProblems(state: StateName, styles: unknown): string[] {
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

export function styleProblems(node: TreeNode, typeOf: TypeOf): string[] {
  return [
    ...ownStyleProblems(node.style),
    ...styleWhenProblems(node.styleWhen, typeOf),
    ...STATES.flatMap((state) => stateProblems(state, node[state])),
  ]
}
