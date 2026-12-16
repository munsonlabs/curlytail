import { unref } from 'vue'
import { ITEM_SOURCE, positionFields, REPEAT_SOURCE } from '../scope.js'

/** A path without the `!` before it that negates it (`!story.isSaved`). */
export const withoutNot = (path) => (typeof path === 'string' && path.startsWith('!') ? path.slice(1) : path)

/** A value path is `"<source>.<keys>"`, `"story.author.name"`, with a `!` in front to negate it: `"!story.isSaved"`. */
export function parsePath(path) {
  const bare = withoutNot(path)
  const [source, ...keys] = bare.split('.')
  return { negate: bare !== path, source, keys }
}

/** Keys a path never reads: they'd reach into what every object is made from (`story.title.constructor`), not the data. */
const UNREADABLE = new Set(['__proto__', 'constructor', 'prototype'])

/** What `keys` reach in `value`, through any refs on the way: undefined as soon as one isn't there. */
export function readPath(value, keys) {
  let current = unref(value)
  for (const key of keys) {
    if (current == null || UNREADABLE.has(key)) return undefined
    current = unref(current[key])
  }
  return current
}

/** Reads raw data by a dotted path (`author.name`), as a widget's `match` does. */
export const readDataPath = (data, path) => readPath(data, path.split('.'))

/** An `on` binding as `{ action, arg }`: a path alone (`"actions.open"`) is an action with no argument. */
export function parseAction(binding) {
  return typeof binding === 'string' ? { action: binding } : binding
}

/**
 * The innermost block above a node that repeats its children (a Repeat): `null` when there's none above it, undefined
 * when the node isn't there.
 */
function innermostRepeat(kit, node, id, above = null) {
  if (node.id === id) return above
  const repeat = kit.blocks[node.type]?.repeats ? node : above
  for (const child of node.children ?? []) {
    const found = innermostRepeat(kit, child, id, repeat)
    if (found !== undefined) return found
  }
  return undefined
}

/**
 * What a Repeat's `item` has: the fields its list's field declares (`items: { type: 'list', item: { fields } }`), else
 * `item` is open, anything under it reads.
 */
function itemValues(kit, repeat) {
  const { source, keys } = parsePath(repeat.bind?.items ?? '')
  const list = keys.length === 1 ? kit.sources[source]?.fields?.[keys[0]] : undefined
  const fields = list?.type === 'list' ? list.item?.fields : undefined
  if (!fields) return [{ path: ITEM_SOURCE, type: 'object', group: ITEM_SOURCE, open: true }]
  return [
    { path: ITEM_SOURCE, type: list.item.type ?? 'object', group: ITEM_SOURCE },
    ...Object.entries(fields).map(([name, field]) => ({ path: `${ITEM_SOURCE}.${name}`, type: field.type, group: ITEM_SOURCE })),
  ]
}

/**
 * Every value a node can read, as `{ path, type, group, description?, open? }`, in the order an editor lists them: the
 * innermost Repeat's `item.*`, the kit's sources' fields, then `repeat.*`. `open` means anything under the path reads too.
 */
export function valuesInScope(kit, definition, nodeId) {
  const sources = []
  for (const [id, source] of Object.entries(kit.sources))
    for (const [name, field] of Object.entries(source.fields ?? {}))
      sources.push({ path: `${id}.${name}`, type: field.type, group: id, description: field.description })
  // Only the innermost Repeat's item is reachable: `item` shadows outer ones.
  const repeat = innermostRepeat(kit, definition.root, nodeId)
  if (!repeat) return sources
  const position = Object.entries(positionFields).map(([name, { type, description }]) => ({
    path: `${REPEAT_SOURCE}.${name}`,
    type,
    group: REPEAT_SOURCE,
    description,
  }))
  return [...itemValues(kit, repeat), ...sources, ...position]
}

/**
 * What a node can read, as `typeOf(path)`: a path's type there, `any` under an open one, or undefined when it's out of
 * scope. Its scope is found once, the first time it's asked.
 */
export function scopeOf(kit, definition, nodeId) {
  let values
  return (path) => {
    values ??= valuesInScope(kit, definition, nodeId)
    const bare = withoutNot(path)
    const found = values.find((value) => value.path === bare)
    if (found) return found.type
    return values.some((value) => value.open && bare.startsWith(`${value.path}.`)) ? 'any' : undefined
  }
}
