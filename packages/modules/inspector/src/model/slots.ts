import type { Definition, TreeNode } from '@curlytail/core'
import { clone, findNode, slotName, walk } from '@curlytail/core/editing'

const DEFAULT_SLOT = 'default'

export const isSlot = (node: TreeNode | undefined): boolean => node?.type === 'Slot'

// What a Slot takes: the children of a use named for it, or with none the rest.
export const slotCalled = (node: TreeNode): string | undefined => (isSlot(node) ? slotName(node) || DEFAULT_SLOT : undefined)

export function slotNameProblem(definition: Definition, id: string, name: string): string | undefined {
  const wanted = name.trim()
  if (!wanted) return undefined
  if (/\s/.test(wanted)) return `A slot's name has no spaces: try “${wanted.replace(/\s+/g, '-')}”.`
  if (wanted === DEFAULT_SLOT) return '“default” is the slot with no name: leave the name blank for it.'
  let other: TreeNode | undefined
  walk(definition.root, (node) => {
    if (!other && node.id !== id && isSlot(node) && slotName(node) === wanted) other = node
  })
  return other && `#${other.id} is the “${wanted}” slot already: give this one another name.`
}

// Blank, it's the default slot; a name with a problem leaves the definition as it was.
export function nameSlot(definition: Definition, id: string, name: string): Definition {
  const wanted = name.trim()
  const slot = findNode(definition.root, id)
  if (!isSlot(slot) || slotName(slot!) === wanted || slotNameProblem(definition, id, wanted)) return definition
  const next = clone(definition)
  const node = findNode(next.root, id)!
  node.props = { ...node.props, name: wanted }
  if (!wanted) delete node.props.name
  if (!Object.keys(node.props).length) delete node.props
  return next
}
