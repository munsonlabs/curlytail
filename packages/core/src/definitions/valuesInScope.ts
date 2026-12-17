import { isComponent, PROP_ACCEPTS } from '../components/define'
import type { Definition, FieldSpec, Kit, TreeNode, ValueInScope, ValueType } from '../types'
import { parsePath, withoutNot } from './paths'
import { STATE_TOGGLE } from './scope'

// What `repeatPosition` gives each item, typed for an editor.
const REPEAT_FIELDS: Record<string, FieldSpec> = {
  index: { type: 'number', description: 'Where the item sits, from 0' },
  number: { type: 'number', description: 'Where the item sits, from 1' },
  first: { type: 'boolean', description: 'Whether it’s the first item' },
  last: { type: 'boolean', description: 'Whether it’s the last item' },
  count: { type: 'number', description: 'How many items are drawn' },
}

// A list that says nothing of its items could hold anything, so anything under `item` reads.
const ANY_ITEM: FieldSpec = { type: 'object', open: true }

const fieldOf = (fields: Record<string, FieldSpec> | undefined, name: string): FieldSpec | undefined =>
  fields && Object.hasOwn(fields, name) ? fields[name] : undefined

const valuesOf = (prefix: string, group: string, fields: Record<string, FieldSpec> = {}): ValueInScope[] =>
  Object.entries(fields).map(([name, field]) => ({
    path: `${prefix}.${name}`,
    type: field.type,
    group,
    description: field.description,
    open: field.open,
  }))

// Null when no repeating block is above the node, undefined when the node isn't in the tree.
function innermostRepeat(kit: Kit, node: TreeNode, id: string, above: TreeNode | null = null): TreeNode | null | undefined {
  if (node.id === id) return above
  const repeat = kit.blocks[node.type]?.repeats ? node : above
  for (const child of node.children ?? []) {
    const found = innermostRepeat(kit, child, id, repeat)
    if (found !== undefined) return found
  }
  return undefined
}

// Each node's innermost repeating block (null for none), found in one walk, for asking of every node in turn.
export function repeatsAbove(kit: Kit, root: TreeNode): Map<string, TreeNode | null> {
  const above = new Map<string, TreeNode | null>()
  const visit = (node: TreeNode, repeat: TreeNode | null) => {
    if (!above.has(node.id)) above.set(node.id, repeat)
    const inner = kit.blocks[node.type]?.repeats ? node : repeat
    node.children?.forEach((child) => visit(child, inner))
  }
  visit(root, null)
  return above
}

function listItem(kit: Kit, repeat: TreeNode): FieldSpec {
  const { source, keys } = parsePath(repeat.bind?.items ?? '')
  const list = keys.length === 1 ? fieldOf(kit.sources[source]?.fields, keys[0]!) : undefined
  return list?.type === 'list' && list.item ? list.item : ANY_ITEM
}

function itemValues(item: FieldSpec): ValueInScope[] {
  const own: ValueInScope = { path: 'item', type: item.type, group: 'item', description: item.description, open: item.open }
  return [own, ...valuesOf('item', 'item', item.fields)]
}

// What a component's use gave it, each as the type it's bound as; what's in an object or a list it can't say.
function propValues(definition: Definition): ValueInScope[] {
  if (!isComponent(definition)) return []
  return Object.entries(definition.props ?? {}).flatMap(([name, declared]) => {
    const type = PROP_ACCEPTS[declared?.type]?.[0]
    return type ? [{ path: `props.${name}`, type, group: 'props', open: type === 'object' || type === 'list' }] : []
  })
}

// What a widget fetched (a component fetches nothing): the answer, open, as it may be anything, and how getting it goes.
function fetchedValues(definition: Definition): ValueInScope[] {
  const fetches: unknown = definition.fetch
  if (isComponent(definition) || typeof fetches !== 'object' || fetches === null) return []
  return Object.keys(fetches).flatMap((name) => [
    { path: `fetch.${name}.data`, type: 'any' as const, group: 'fetch', description: 'What the URL answered', open: true },
    { path: `fetch.${name}.loading`, type: 'boolean' as const, group: 'fetch', description: 'It’s being fetched, and nothing’s arrived yet' },
    { path: `fetch.${name}.failed`, type: 'boolean' as const, group: 'fetch', description: 'The last fetch didn’t work' },
  ])
}

function stateValues(definition: Definition): ValueInScope[] {
  const state: unknown = definition.state
  if (isComponent(definition) || typeof state !== 'object' || state === null) return []
  return Object.entries(state).flatMap(([name, initial]) => {
    const type = typeof initial
    if (type !== 'boolean' && type !== 'number' && type !== 'string') return []
    const value: ValueInScope = { path: `state.${name}`, type, group: 'state' }
    if (type !== 'boolean') return [value]
    return [value, { path: `state.${STATE_TOGGLE}.${name}`, type: 'action' as const, group: 'state', description: `Flips ${name}` }]
  })
}

// Read once per set of sources: every node a widget's checked asks for them, and again for each path it reads.
const valuesOfSources = new WeakMap<Kit['sources'], ValueInScope[]>()

function sourceValues(kit: Kit): ValueInScope[] {
  const known = valuesOfSources.get(kit.sources)
  if (known) return known
  const values = Object.entries(kit.sources).flatMap(([id, source]) => valuesOf(id, id, source.fields))
  valuesOfSources.set(kit.sources, values)
  return values
}

const isUnder = (path: string, value: ValueInScope): boolean => !!value.open && path.startsWith(`${value.path}.`)

export const openSources = (kit: Kit): string[] => Object.keys(kit.sources).filter((id) => kit.sources[id]!.open)

// What a page with no item reads: the kit's open sources, the app's context.
export const contextValues = (kit: Kit): ValueInScope[] => sourceValues(kit).filter((value) => kit.sources[value.group]?.open)

// A path under an open source that no field declares: it reads, but may be misspelt.
export function undeclaredOpenPath(kit: Kit, path: string): boolean {
  const bare = withoutNot(path)
  const { source } = parsePath(bare)
  if (!kit.sources[source]?.open) return false
  const declared = sourceValues(kit).filter((value) => value.group === source)
  return !declared.some((value) => value.path === bare || isUnder(bare, value))
}

// In the order an editor lists them: the innermost Repeat's item, the kit's sources, a component's props or a widget's fetches and state, then where the item sits.
export function valuesInScope(kit: Kit, definition: Definition, nodeId: string): ValueInScope[] {
  return valuesUnder(kit, definition, innermostRepeat(kit, definition.root, nodeId) ?? null)
}

function valuesUnder(kit: Kit, definition: Definition, repeat: TreeNode | null): ValueInScope[] {
  const sources = [...sourceValues(kit), ...propValues(definition), ...fetchedValues(definition), ...stateValues(definition)]
  if (!repeat) return sources
  return [...itemValues(listItem(kit, repeat)), ...sources, ...valuesOf('repeat', 'repeat', REPEAT_FIELDS)]
}

export type TypeOf = (path: string) => ValueType | undefined

// Asked of every path a node reads, so its values are found once, the first time.
// A path under an open source reads whether or not a field declares it.
export function typeIn(listValues: () => ValueInScope[], open: readonly string[] = []): TypeOf {
  let values: ValueInScope[] | undefined
  const underOpen = (bare: string) => open.some((id) => bare.startsWith(`${id}.`))
  return (path) => {
    values ??= listValues()
    const bare = withoutNot(path)
    const found = values.find((value) => value.path === bare)?.type
    const type = found ?? (values.some((value) => isUnder(bare, value)) || underOpen(bare) ? 'any' : undefined)
    return type && bare !== path ? 'boolean' : type
  }
}

export const scopeOf = (kit: Kit, definition: Definition, nodeId: string): TypeOf =>
  typeIn(() => valuesInScope(kit, definition, nodeId), openSources(kit))

// The same for a node under `repeat`, its innermost repeating block, as `repeatsAbove` found it.
export const scopeUnder = (kit: Kit, definition: Definition, repeat: TreeNode | null): TypeOf =>
  typeIn(() => valuesUnder(kit, definition, repeat), openSources(kit))
