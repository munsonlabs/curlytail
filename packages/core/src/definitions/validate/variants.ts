import type { Definition, Kit, NodeOverride, Problem, Variant, VariantRule } from '../../types'
import { accessibilityWarnings } from './accessibility'
import { hasTest } from '../match'
import { SIZES } from '../sizes'
import { findNode } from '../tree'
import { applyVariant, BASE_VARIANT } from '../variants'
import { scopeUnder } from '../valuesInScope'
import type { TypeOf } from '../valuesInScope'
import { ifProblems } from './conditions'
import { noticingOpenPaths, openPathWarning } from './openPaths'
import { treeProblems } from './tree'

const isSize = (size: unknown): boolean => SIZES.some((range) => range.size === size)

function whenProblems(rule: VariantRule | undefined, typeOf: TypeOf): string[] {
  const problems = hasTest(rule?.if) ? ifProblems(rule.if, 'rule', typeOf) : []
  if (rule?.size !== undefined && !Array.isArray(rule.size)) problems.push('"when.size" is a list of sizes')
  else for (const size of rule?.size ?? []) if (!isSize(size)) problems.push(`Unknown size "${size}"`)
  if (rule?.scheme !== undefined && rule.scheme !== 'light' && rule.scheme !== 'dark')
    problems.push(`Unknown scheme "${String(rule.scheme)}": a rule tests "light" or "dark"`)
  return problems
}

const isGroupName = (group: unknown): boolean => typeof group === 'string' && /^\S+$/.test(group)

function overrideProblems(definition: Definition, nodeId: string, override: NodeOverride): string[] {
  const node = findNode(definition.root, nodeId)
  if (!node) return ["Overrides a node that doesn't exist"]
  const children = new Set(node.children?.map((child) => child.id))
  return (override.order ?? []).filter((id) => !children.has(id)).map((id) => `Orders "${id}", which isn't a child`)
}

function ownProblems(kit: Kit, definition: Definition, variant: Variant, taken: Set<string>): Problem[] {
  const problems: Problem[] = []
  const at = (message: string, nodeId?: string) => problems.push(nodeId ? { variant: variant.id, nodeId, message } : { variant: variant.id, message })
  if (variant.id === BASE_VARIANT) at(`"${BASE_VARIANT}" is the widget without a variant, so no variant can take it`)
  else if (taken.has(variant.id)) at(`Two variants share the id "${variant.id}"`)
  else if (/\s/.test(variant.id)) at(`"${variant.id}" has a space: a widget names the variants it draws separated by them`)
  taken.add(variant.id)
  if (variant.group !== undefined && !isGroupName(variant.group)) at('A variant’s group is a name, with no spaces')
  const { typeOf, undeclared } = noticingOpenPaths(kit, scopeUnder(kit, definition, null))
  whenProblems(variant.when, typeOf).forEach((message) => at(message))
  for (const path of undeclared()) problems.push({ variant: variant.id, message: openPathWarning(path), severity: 'warning' })
  for (const [nodeId, override] of Object.entries(variant.overrides ?? {}))
    overrideProblems(definition, nodeId, override).forEach((message) => at(message, nodeId))
  return problems
}

const problemKey = (problem: Problem): string => `${problem.nodeId ?? ''}|${problem.message}`

// Overrides can change any prop or binding, so the tree each variant draws is checked too, saying only what's new to it.
export function variantProblems(kit: Kit, definition: Definition, baseProblems: readonly Problem[]): Problem[] {
  const known = new Set(baseProblems.map(problemKey))
  const taken = new Set<string>()
  return (definition.variants ?? []).flatMap((variant) => {
    const applied = applyVariant(definition, variant.id)
    const drawn = [...treeProblems(kit, applied), ...accessibilityWarnings(applied)].filter((problem) => !known.has(problemKey(problem)))
    return [...ownProblems(kit, definition, variant, taken), ...drawn.map((problem) => ({ ...problem, variant: variant.id }))]
  })
}
