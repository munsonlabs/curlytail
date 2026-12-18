import type { Definition, NodeOverride, StyleRule, TreeNode } from '@curlytail/core'
import { clone, findNode } from '@curlytail/core/editing'
import type { Field, NodeField } from '../types'

type Keyed = Record<string, unknown>

// What a variant can change of a node, as core draws a variant; the rest is the base's in every variant.
const OVERRIDDEN = ['props', 'bind', 'style', 'bindStyle', 'hover', 'pressed', 'focus'] as const

type OverriddenField = (typeof OVERRIDDEN)[number]

export const overridable = (field: Field): field is OverriddenField => (OVERRIDDEN as readonly string[]).includes(field)

const fieldsOf = (holder: TreeNode | NodeOverride) => holder as unknown as Partial<Record<NodeField, Keyed>>

export const overrideOf = (definition: Definition, variant: string | undefined, id: string): NodeOverride | undefined =>
  variant ? definition.variants?.find((each) => each.id === variant)?.overrides?.[id] : undefined

function merged(base: Keyed | undefined, over: Keyed): Keyed {
  const values = { ...base }
  for (const [key, value] of Object.entries(over)) {
    if (value === null) delete values[key]
    else values[key] = value
  }
  return values
}

export function effectiveNode(definition: Definition, variant: string | undefined, id: string): TreeNode | undefined {
  const node = findNode(definition.root, id)
  const override = overrideOf(definition, variant, id)
  if (!node || !override) return node
  const drawn = { ...node }
  for (const field of OVERRIDDEN) {
    const over = fieldsOf(override)[field]
    if (over) fieldsOf(drawn)[field] = merged(fieldsOf(node)[field], over)
  }
  if (override.styleWhen === null) delete drawn.styleWhen
  else if (override.styleWhen) drawn.styleWhen = override.styleWhen
  return drawn
}

export function isOverridden(definition: Definition, variant: string | undefined, id: string, field: Field, key?: string): boolean {
  if (field === 'styleWhen') return overrideOf(definition, variant, id)?.styleWhen !== undefined
  if (!overridable(field)) return false
  const values = overrideOf(definition, variant, id)?.[field]
  return key === undefined ? values !== undefined : values?.[key] !== undefined
}

function variantOverride(next: Definition, variant: string, id: string): NodeOverride {
  const found = next.variants?.find((each) => each.id === variant)
  if (!found) throw new Error(`[curlytail] The widget has no variant “${variant}”.`)
  found.overrides ??= {}
  return (found.overrides[id] ??= {})
}

function tidyOverride(next: Definition, variant: string, id: string): void {
  const found = next.variants?.find((each) => each.id === variant)
  const override = found?.overrides?.[id]
  if (!found?.overrides || !override) return
  for (const field of OVERRIDDEN) if (override[field] && !Object.keys(override[field]!).length) delete override[field]
  if (!Object.keys(override).length) delete found.overrides[id]
  if (!Object.keys(found.overrides).length) delete found.overrides
}

function setInVariant(definition: Definition, variant: string, id: string, field: OverriddenField, key: string, value: unknown): Definition {
  const next = clone(definition)
  const values = (variantOverride(next, variant, id)[field] ??= {}) as Keyed
  const inBase = fieldsOf(findNode(definition.root, id) ?? { id, type: '' })[field]?.[key] !== undefined
  // What the base has, taken away in a variant, is a `null` over it; a prop can only be changed, never taken away.
  if (value !== undefined) values[key] = value
  else if (field !== 'props' && inBase) values[key] = null
  else delete values[key]
  tidyOverride(next, variant, id)
  return next
}

// With a variant, only what it can change lands, in its overrides; anything else is refused, and the definition
// comes back as it was.
export function setField(
  definition: Definition,
  variant: string | undefined,
  id: string,
  field: Field,
  key: string | undefined,
  value: unknown,
): Definition {
  if (variant) return overridable(field) && key !== undefined ? setInVariant(definition, variant, id, field, key, value) : definition
  const next = clone(definition)
  const node = findNode(next.root, id)
  if (!node) return definition
  if (field === 'if') {
    if (value === undefined) delete node.if
    else node.if = value as TreeNode['if']
    return next
  }
  if (key === undefined) return definition
  const holder = fieldsOf(node)
  const values: Keyed = { ...holder[field] }
  if (value === undefined) delete values[key]
  else values[key] = value
  if (Object.keys(values).length) holder[field] = values
  else delete holder[field]
  return next
}

export function resetField(definition: Definition, variant: string | undefined, id: string, field: Field, key?: string): Definition {
  if (!variant || !(overridable(field) || field === 'styleWhen') || overrideOf(definition, variant, id)?.[field] === undefined) return definition
  const next = clone(definition)
  const override = variantOverride(next, variant, id)
  if (key === undefined || field === 'styleWhen') delete override[field]
  else delete override[field]![key]
  tidyOverride(next, variant, id)
  return next
}

// The fixed value stays: it's drawn while the data has none.
export const bindProp = (definition: Definition, variant: string | undefined, id: string, prop: string, path: string | undefined): Definition =>
  setField(definition, variant, id, 'bind', prop, path || undefined)

// In a variant, its rules in place of the base's, none at all a `null` over them.
export function setStyleWhen(definition: Definition, variant: string | undefined, id: string, rules: readonly StyleRule[] | undefined): Definition {
  const next = clone(definition)
  if (variant) {
    const override = variantOverride(next, variant, id)
    if (rules?.length) override.styleWhen = [...rules]
    else if (findNode(definition.root, id)?.styleWhen) override.styleWhen = null
    else delete override.styleWhen
    tidyOverride(next, variant, id)
    return next
  }
  const node = findNode(next.root, id)
  if (!node) return definition
  if (rules?.length) node.styleWhen = [...rules]
  else delete node.styleWhen
  return next
}

export function setHidden(definition: Definition, variant: string, id: string, hidden: boolean): Definition {
  if (id === definition.root.id) return definition
  const next = clone(definition)
  const override = variantOverride(next, variant, id)
  if (hidden) override.hidden = true
  else delete override.hidden
  tidyOverride(next, variant, id)
  return next
}

export function hiddenIn(definition: Definition, variant: string | undefined): Set<string> {
  const overrides = (variant && definition.variants?.find((each) => each.id === variant)?.overrides) || {}
  return new Set(Object.keys(overrides).filter((id) => overrides[id]!.hidden))
}
