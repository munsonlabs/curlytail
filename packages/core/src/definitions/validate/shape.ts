import type { Problem } from '../../types'
import { isTemplateOrigin } from '../template/fromTemplate'
import { isFilledString } from '../isFilledString'
import { isRecord } from '../isRecord'
import { isStyleValue } from '../styles'

type Json = Record<string, unknown>

// A widget's published file is named for its id (`widgets/<id>.<hash>.json`), so it's what a file's name can hold.
const WIDGET_ID = /^[a-z0-9][a-z0-9-]*$/

const isListOf = (value: unknown, each: (one: unknown) => boolean): boolean => Array.isArray(value) && value.every(each)

const isTokenValues = (value: unknown): value is Record<string, string> =>
  isRecord(value) && Object.values(value).every((one) => typeof one === 'string')

const VARS_PROBLEM = '"vars" is an object of token values, by name: { "accent": "#0f766e" }'

// An empty var is one still being written, as an empty style is.
function varsProblems(vars: unknown): string[] {
  if (vars === undefined) return []
  if (!isTokenValues(vars)) return [VARS_PROBLEM]
  return Object.entries(vars)
    .filter(([, value]) => value !== '' && !isStyleValue(value))
    .map(([name]) => `Var "${name}" would load something, so it's left out: no url(), image-set(), expression() or backslash`)
}

const isAction = (value: unknown): boolean =>
  isFilledString(value) || (isRecord(value) && isFilledString(value.action) && (value.arg === undefined || isFilledString(value.arg)))

function nodeFieldProblems(node: Json): string[] {
  const problems: string[] = []
  if (!isFilledString(node.type)) problems.push('A node needs a type: the block that draws it')
  if (node.props !== undefined && !isRecord(node.props)) problems.push('"props" is an object of values, by prop')
  if (node.bind !== undefined && !(isRecord(node.bind) && Object.values(node.bind).every(isFilledString)))
    problems.push('"bind" is an object of value paths, by prop')
  if (node.on !== undefined && !(isRecord(node.on) && Object.values(node.on).every(isAction)))
    problems.push('"on" is an object of actions, by event: a path, or { "action", "arg" }')
  if (node.slot !== undefined && typeof node.slot !== 'string') problems.push('"slot" is the name of a place in its parent')
  if (node.children !== undefined && !Array.isArray(node.children)) problems.push('"children" is a list of nodes')
  return problems
}

function nodeShapeProblems(node: unknown): Problem[] {
  if (!isRecord(node) || !isFilledString(node.id)) return [{ message: 'Each node is an object with an id and a type' }]
  const nodeId = node.id
  const own = nodeFieldProblems(node).map((message) => ({ nodeId, message }))
  const children = Array.isArray(node.children) ? node.children.flatMap(nodeShapeProblems) : []
  return [...own, ...children]
}

function overridesProblem(overrides: unknown): string | undefined {
  if (overrides === undefined) return undefined
  if (!isRecord(overrides) || !Object.values(overrides).every(isRecord)) return '"overrides" is an object of changes, by node id'
  for (const override of Object.values(overrides) as Json[]) {
    if (override.props !== undefined && !isRecord(override.props)) return 'An override\'s "props" is an object of values, by prop'
    if (override.bind !== undefined && !isRecord(override.bind)) return 'An override\'s "bind" is an object of value paths, by prop'
    if (override.bindStyle !== undefined && !isRecord(override.bindStyle))
      return 'An override\'s "bindStyle" is an object of value paths, by CSS property'
    if (override.order !== undefined && !isListOf(override.order, isFilledString)) return 'An override\'s "order" is a list of its children\'s ids'
  }
  return undefined
}

function variantShapeProblems(variant: unknown): Problem[] {
  if (!isRecord(variant) || !isFilledString(variant.id)) return [{ message: 'Each variant is an object with an id' }]
  const variantId = variant.id
  const problems: string[] = []
  if (variant.when !== undefined && !isRecord(variant.when)) problems.push('"when" is a rule: an "if", a "size", a "minWidth" or a "maxWidth"')
  const overrides = overridesProblem(variant.overrides)
  if (overrides) problems.push(overrides)
  problems.push(...varsProblems(variant.vars))
  return problems.map((message) => ({ variant: variantId, message }))
}

export function shapeProblems(definition: unknown): Problem[] {
  if (!isRecord(definition)) return [{ message: 'A widget is an object: { "version", "id", "root" }' }]
  const problems: Problem[] = []
  if (!isFilledString(definition.id)) problems.push({ message: 'A widget needs an id' })
  else if (!WIDGET_ID.test(definition.id))
    problems.push({ message: "A widget's id is lowercase letters, digits and dashes, as its file is named for it" })
  if (definition.root === undefined) problems.push({ message: 'A widget needs a root: the node its tree starts from' })
  else problems.push(...nodeShapeProblems(definition.root))
  problems.push(...varsProblems(definition.vars).map((message) => ({ message })))
  if (definition.fixedColors !== undefined && typeof definition.fixedColors !== 'boolean')
    problems.push({ message: '"fixedColors" is true or false: whether its colours look the same light or dark' })
  if (definition.template !== undefined && !isTemplateOrigin(definition.template))
    problems.push({ message: '"template" is the template widget it was copied from: { "id", "fingerprint", "base" }' })
  const { variants } = definition
  if (Array.isArray(variants)) problems.push(...variants.flatMap(variantShapeProblems))
  else if (variants !== undefined) problems.push({ message: '"variants" is a list of variants' })
  return problems
}
