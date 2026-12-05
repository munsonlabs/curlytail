import { findNode } from '@curlytail/core/editing'

/**
 * Edits to a node's `props`, as the props panel makes them. A prop left empty is left out, so the JSON says only what's
 * chosen and the block's default does the rest.
 */

/** A value as a field gives it, as its prop's type: a number from its text, nothing for an empty field. */
export function fieldValue(type, raw) {
  if (raw === '' || raw == null) return undefined
  if (type === 'number') return Number.isFinite(Number(raw)) ? Number(raw) : undefined
  return raw
}

/** Sets one prop of the node `nodeId` in `definition`, a copy to change: `undefined` takes it out. */
export function setProp(definition, nodeId, name, value) {
  const node = findNode(definition.root, nodeId)
  if (!node) return
  const { [name]: _, ...rest } = node.props ?? {}
  const props = value === undefined ? rest : { ...rest, [name]: value }
  if (Object.keys(props).length) node.props = props
  else delete node.props
}
