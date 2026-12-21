import type { Definition, NodeOverride, TreeNode, Variant } from '../types'
import { isRecord } from './isRecord'
import { walk } from './tree'

export interface Spot {
  variant: string | null
  node: string | null
  field: string
  name: string | null
}

export interface Units {
  values: Map<string, unknown>
  root: string
  children: Map<string, string[]>
  parents: Map<string, string>
  variants: string[]
  // What a node is called in words where it has no block to say it (a layout's sections and slots).
  words?: Map<string, string>
}

const DEFINITION_SPLIT = ['props', 'vars', 'state', 'fetch']
const DEFINITION_LEFT_OUT = ['id', 'version', 'root', 'variants', 'template']
const NODE_SPLIT = ['props', 'bind', 'on', 'style', 'bindStyle', 'hover', 'pressed', 'focus']
const OVERRIDE_SPLIT = ['props', 'bind', 'style', 'bindStyle', 'hover', 'pressed', 'focus']

// Keys sorted at every level, so a value saved with its keys in another order reads the same.
export function keysInOrder(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(keysInOrder)
  if (!isRecord(value)) return value
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, keysInOrder(value[key])]),
  )
}

export const sameValue = (one: unknown, other: unknown): boolean => JSON.stringify(keysInOrder(one)) === JSON.stringify(keysInOrder(other))

export const keyOf = ({ variant, node, field, name }: Spot): string => JSON.stringify([variant, node, field, name])

export function spotOf(key: string): Spot {
  const [variant, node, field, name] = JSON.parse(key) as [string | null, string | null, string, string | null]
  return { variant, node, field, name }
}

export const idKey = (variant: string | null, node: string | null): string => keyOf({ variant, node, field: 'id', name: null })

export const hasNode = (units: Units, id: string): boolean => units.values.has(idKey(null, id))

export const hasVariant = (units: Units, id: string): boolean => units.values.has(idKey(id, null))

export const nodeType = (units: Units, id: string): unknown => units.values.get(keyOf({ variant: null, node: id, field: 'type', name: null }))

export function addUnits(values: Map<string, unknown>, at: Pick<Spot, 'variant' | 'node'>, record: object, split: string[], leftOut: string[]) {
  for (const [field, value] of Object.entries(record)) {
    if (leftOut.includes(field) || value === undefined) continue
    if (split.includes(field) && isRecord(value) && Object.keys(value).length)
      for (const [name, each] of Object.entries(value)) values.set(keyOf({ ...at, field, name }), each)
    else values.set(keyOf({ ...at, field, name: null }), value)
  }
}

export function toUnits(definition: Definition): Units {
  const values = new Map<string, unknown>()
  const children = new Map<string, string[]>()
  const parents = new Map<string, string>()
  addUnits(values, { variant: null, node: null }, definition, DEFINITION_SPLIT, DEFINITION_LEFT_OUT)
  walk(definition.root, (node) => {
    addUnits(values, { variant: null, node: node.id }, node, NODE_SPLIT, ['children'])
    if (!Array.isArray(node.children)) return
    children.set(
      node.id,
      node.children.map((child) => child.id),
    )
    for (const child of node.children) parents.set(child.id, node.id)
  })
  for (const variant of definition.variants ?? []) {
    addUnits(values, { variant: variant.id, node: null }, variant, ['vars'], ['overrides'])
    for (const [nodeId, override] of Object.entries(variant.overrides ?? {}))
      addUnits(values, { variant: variant.id, node: nodeId }, override, OVERRIDE_SPLIT, [])
  }
  return { values, root: definition.root.id, children, parents, variants: (definition.variants ?? []).map((variant) => variant.id) }
}

function put(record: Record<string, unknown>, field: string, name: string | null, value: unknown) {
  const held = record[field]
  if (name !== null) record[field] = { ...(isRecord(held) ? held : {}), [name]: value }
  else record[field] = isRecord(held) && isRecord(value) ? { ...value, ...held } : value
}

// Each node's, each variant's and each override's fields, put back together from their units.
export function recordsOf(units: Units) {
  const records = new Map<string, Record<string, unknown>>()
  for (const [key, value] of units.values) {
    const { variant, node, field, name } = spotOf(key)
    const owner = JSON.stringify([variant, node])
    const record = records.get(owner) ?? {}
    put(record, field, name, value)
    records.set(owner, record)
  }
  const own = (variant: string | null, node: string | null) => records.get(JSON.stringify([variant, node])) ?? {}
  const overridesIn = (variantId: string) => {
    const overrides: Record<string, Record<string, unknown>> = {}
    for (const [owner, record] of records) {
      const [variant, node] = JSON.parse(owner) as [string | null, string | null]
      if (variant === variantId && node !== null) overrides[node] = record
    }
    return overrides
  }
  return { own, overridesIn }
}

export function fromUnits(units: Units, { version, id }: Pick<Definition, 'version' | 'id'>): Definition {
  const { own, overridesIn } = recordsOf(units)
  const nodeAt = (nodeId: string): TreeNode => {
    const kids = units.children.get(nodeId)
    const node = own(null, nodeId) as unknown as TreeNode
    return kids ? { ...node, children: kids.map(nodeAt) } : node
  }
  const variants = units.variants.map((variantId): Variant => {
    const overrides = overridesIn(variantId) as Record<string, NodeOverride>
    const variant = own(variantId, null) as unknown as Variant
    return Object.keys(overrides).length ? { ...variant, overrides } : variant
  })
  return { version, id, ...own(null, null), root: nodeAt(units.root), ...(variants.length && { variants }) }
}
