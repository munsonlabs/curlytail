import type { Definition, PropSpec } from '@curlytail/core'
import { findNode } from '@curlytail/core/editing'

/** What a field gives, as its prop's type: a number from its text, nothing for an empty field. */
export function fieldValue(type: PropSpec['type'], raw: string): unknown {
  if (raw === '') return undefined
  if (type === 'number') return Number.isFinite(Number(raw)) ? Number(raw) : undefined
  return raw
}

// A prop left empty is left out, so the JSON says only what's chosen and the block's default does the rest.
export function setProp(draft: Definition, nodeId: string, name: string, value: unknown): void {
  const node = findNode(draft.root, nodeId)
  if (!node) return
  const { [name]: _replaced, ...rest } = node.props ?? {}
  const props = value === undefined ? rest : { ...rest, [name]: value }
  if (Object.keys(props).length) node.props = props
  else delete node.props
}
