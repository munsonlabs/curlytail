import type { Definition, TreeNode, Variant } from '@curlytail/core'
import { clone, findNode, parentOf } from '@curlytail/core/editing'
import { nodesOf } from './nodes'

// A change to a widget as the AI (or a quick command) sends it, rather than the whole widget:
// `{ "op": "set", "node": "title", "path": "props.lines", "value": 3 }`. `createEditSchema` holds a model to these.
export interface Edit {
  op: string
  node?: unknown
  parent?: string
  index?: number
  path?: string
  value?: unknown
  variant?: unknown
  definition?: unknown
}

export interface EditProblem {
  edit: number
  message: string
}

type Bag = Record<string, unknown>

const NODE_FIELDS = ['props', 'bind', 'on', 'if', 'style', 'bindStyle', 'styleWhen', 'hover', 'pressed', 'focus', 'slot']
// A widget's own `props` are a component's: what its uses can give it.
const WIDGET_FIELDS = ['name', 'match', 'vars', 'state', 'fixedColors', 'props']

// What an edit names (a node, a variant), as a sentence says it.
const named = (value: unknown) => (typeof value === 'string' ? value : JSON.stringify(value))

const isBag = (value: unknown): value is Bag => typeof value === 'object' && value !== null && !Array.isArray(value)

// They reach what every object is made from, so setting one would change every object, never the widget.
const UNSETTABLE = new Set(['__proto__', 'constructor', 'prototype'])

// A null value removes what's at the path, and makes nothing on the way to it.
function setPath(target: Bag, path: string, value: unknown) {
  const keys = path.split('.')
  const last = keys.pop()!
  let current = target
  for (const key of keys) {
    if (!isBag(current[key])) {
      if (value === null) return
      current[key] = {}
    }
    current = current[key] as Bag
  }
  if (value === null) delete current[last]
  else current[last] = value
}

const insertAt = (children: unknown[], index: unknown) =>
  Number.isInteger(index) && (index as number) >= 0 && (index as number) <= children.length ? (index as number) : children.length

// The validator would report a variant's overrides of a node that's gone, so they go with it.
function forgetNode(draft: Definition, node: TreeNode) {
  for (const variant of draft.variants ?? []) for (const gone of nodesOf(node)) delete variant.overrides?.[gone.id]
}

function setField(draft: Definition, edit: Edit): string | undefined {
  if (typeof edit.path !== 'string' || !edit.path) return 'needs a "path"'
  if (edit.path.split('.').some((key) => UNSETTABLE.has(key))) return `"${edit.path}" isn't a path in the widget`
  const field = edit.path.split('.')[0]!
  const value = edit.value ?? null
  if (edit.variant !== undefined) {
    const variant = draft.variants?.find((each) => each.id === edit.variant)
    if (!variant) return `no variant "${named(edit.variant)}"`
    if (field === 'id') return "can't change a variant's id"
    setPath(variant as unknown as Bag, edit.path, value)
    return undefined
  }
  if (edit.node !== undefined) {
    const node = findNode(draft.root, named(edit.node))
    if (!node) return `no node "${named(edit.node)}"`
    if (!NODE_FIELDS.includes(field)) return `a node's "${field}" can't be set: only ${NODE_FIELDS.join(', ')}`
    setPath(node as unknown as Bag, edit.path, value)
    return undefined
  }
  if (!WIDGET_FIELDS.includes(field)) return `the widget's "${field}" can't be set: only ${WIDGET_FIELDS.join(', ')}`
  setPath(draft as unknown as Bag, edit.path, value)
  return undefined
}

function addNode(draft: Definition, edit: Edit): string | undefined {
  const parent = findNode(draft.root, named(edit.parent))
  if (!parent) return `no node "${named(edit.parent)}"`
  const node = edit.node as Partial<TreeNode> | undefined
  if (!isBag(node) || typeof node.id !== 'string' || typeof node.type !== 'string') return 'needs a "node" with an id and a type'
  if (findNode(draft.root, node.id)) return `there's already a node "${node.id}"`
  const children = (parent.children ??= [])
  children.splice(insertAt(children, edit.index), 0, node as TreeNode)
  return undefined
}

function removeNode(draft: Definition, edit: Edit): string | undefined {
  const node = findNode(draft.root, named(edit.node))
  if (!node) return `no node "${named(edit.node)}"`
  const parent = parentOf(draft.root, node.id)
  if (!parent) return "can't remove the root"
  parent.children = parent.children!.filter((child) => child !== node)
  forgetNode(draft, node)
  return undefined
}

function moveNode(draft: Definition, edit: Edit): string | undefined {
  const node = findNode(draft.root, named(edit.node))
  const target = findNode(draft.root, named(edit.parent))
  if (!node) return `no node "${named(edit.node)}"`
  const parent = parentOf(draft.root, node.id)
  if (!parent) return "can't move the root"
  if (!target) return `no node "${named(edit.parent)}"`
  if (findNode(node, target.id)) return "can't move a node inside itself"
  parent.children = parent.children!.filter((child) => child !== node)
  const children = (target.children ??= [])
  children.splice(insertAt(children, edit.index), 0, node)
  return undefined
}

function addVariant(draft: Definition, edit: Edit): string | undefined {
  const variant = edit.variant as Partial<Variant> | undefined
  if (!isBag(variant) || typeof variant.id !== 'string') return 'needs a "variant" with an id'
  if (draft.variants?.some((each) => each.id === variant.id)) return `there's already a variant "${variant.id}"`
  ;(draft.variants ??= []).push(variant as Variant)
  return undefined
}

function removeVariant(draft: Definition, edit: Edit): string | undefined {
  if (!draft.variants?.some((each) => each.id === edit.variant)) return `no variant "${named(edit.variant)}"`
  draft.variants = draft.variants.filter((each) => each.id !== edit.variant)
  return undefined
}

function replaceWidget(draft: Definition, edit: Edit): string | undefined {
  if (!isBag(edit.definition) || !isBag(edit.definition.root)) return 'needs a whole "definition"'
  for (const key of Object.keys(draft)) delete (draft as unknown as Bag)[key]
  Object.assign(draft, clone(edit.definition))
  return undefined
}

// What each op does to the draft: why it couldn't, or nothing when it did.
const OPS: Record<string, (draft: Definition, edit: Edit) => string | undefined> = {
  set: setField,
  add: addNode,
  remove: removeNode,
  move: moveNode,
  'add-variant': addVariant,
  'remove-variant': removeVariant,
  replace: replaceWidget,
}

export const EDIT_OPS = Object.keys(OPS)

function applyEdit(draft: Definition, edit: Edit): string | undefined {
  const op = isBag(edit) ? OPS[String(edit.op)] : undefined
  if (!op) return `unknown op "${String((edit as Partial<Edit> | undefined)?.op)}": use ${EDIT_OPS.join(', ')}`
  return op(draft, edit)
}

// Edits applied in order to a copy, all or nothing: the first that can't apply comes back as the problem.
export function applyEdits(definition: Definition, edits: unknown): { definition: Definition; problems: EditProblem[] } {
  if (!Array.isArray(edits)) return { definition, problems: [{ edit: -1, message: 'Edits must be a list' }] }
  const draft = clone(definition)
  for (const [at, edit] of edits.entries()) {
    const problem = applyEdit(draft, edit as Edit)
    if (problem) return { definition, problems: [{ edit: at, message: `Edit ${at + 1} (${String((edit as Partial<Edit>)?.op)}): ${problem}` }] }
  }
  return { definition: draft, problems: [] }
}
