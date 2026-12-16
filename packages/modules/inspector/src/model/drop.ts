import type { Definition, Kit } from '@curlytail/core'
import { findNode, parentOf } from '@curlytail/core/editing'
import { withSuggestedBindings } from './bindings'
import { fitsAt } from './fits'
import { addNode, isInside, moveNode, newNode, placeFor } from './nodes'
import { childrenIn, reorderInVariant } from './order'
import type { DraggedItem, Edited, FieldHints, Position } from '../types'

// `at` is how far down `to` the pointer is, 0 to 1. A container's middle half takes it inside, the root anywhere; with a
// variant pinned, only a sibling's before or after, where it reorders.
export function dropPosition(
  kit: Kit,
  definition: Definition,
  variant: string | undefined,
  from: string | undefined,
  to: string,
  at: number,
): Position | undefined {
  if (from && (to === from || isInside(definition.root, from, to))) return undefined
  const root = definition.root.id
  if (variant) {
    const siblings = !!from && to !== root && parentOf(definition.root, to)?.id === parentOf(definition.root, from)?.id
    return siblings ? (at < 0.5 ? 'before' : 'after') : undefined
  }
  if (to === root) return 'inside'
  const node = findNode(definition.root, to)
  if (node && kit.blocks[node.type]?.container) return at < 0.25 ? 'before' : at > 0.75 ? 'after' : 'inside'
  return at < 0.5 ? 'before' : 'after'
}

// Beside another, it goes in that one's slot.
export function dropped(
  definition: Definition,
  variant: string | undefined,
  from: string,
  to: string,
  position: Position,
  slot?: string,
): Definition {
  if (position === 'inside') return moveNode(definition, from, to, undefined, slot)
  const parent = parentOf(definition.root, to)
  if (!parent) return definition
  const siblings = childrenIn(definition, variant, parent)
    .map((child) => child.id)
    .filter((id) => id !== from)
  const index = siblings.indexOf(to) + (position === 'after' ? 1 : 0)
  if (variant) return reorderInVariant(definition, variant, from, index)
  return moveNode(definition, from, parent.id, index, findNode(definition.root, to)?.slot ?? null)
}

export function inserted(
  kit: Kit,
  definition: Definition,
  type: string,
  to: string,
  position: Position,
  props?: Record<string, unknown>,
  slot?: string,
  fieldHints?: FieldHints,
): Edited {
  const node = newNode(kit, definition, type, props)
  const placed = (next: Definition): Edited => ({ definition: withSuggestedBindings(kit, next, node.id, fieldHints), id: node.id })
  if (position === 'inside') return placed(addNode(definition, to, slot ? { ...node, slot } : node))
  const parent = parentOf(definition.root, to)
  if (!parent) return { definition, id: to }
  const index = parent.children!.findIndex((child) => child.id === to) + (position === 'after' ? 1 : 0)
  const besideSlot = findNode(definition.root, to)?.slot
  return placed(addNode(definition, parent.id, besideSlot ? { ...node, slot: besideSlot } : node, index))
}

export const itemType = (definition: Definition, item: DraggedItem): string | undefined =>
  item.block ?? (item.node ? findNode(definition.root, item.node)?.type : undefined)

// A new block is a change of structure, so it never lands in a variant; a variant only reorders, so slots aren't asked.
export function itemPosition(
  kit: Kit,
  definition: Definition,
  variant: string | undefined,
  item: DraggedItem,
  to: string,
  at: number,
): Position | undefined {
  if (item.block && variant) return undefined
  if (!item.block && !item.node) return undefined
  const position = dropPosition(kit, definition, variant, item.node, to, at)
  if (!position || variant) return position
  const type = itemType(definition, item)
  return type && fitsAt(kit, definition, to, position, type, item.node) ? position : undefined
}

export const dropEffect = (item: DraggedItem): 'copy' | 'move' => (item.block ? 'copy' : 'move')

export function dropItem(
  kit: Kit,
  definition: Definition,
  variant: string | undefined,
  item: DraggedItem,
  to: string,
  position: Position,
  slot?: string,
  fieldHints?: FieldHints,
): Edited {
  if (item.block) return inserted(kit, definition, item.block, to, position, item.props, slot, fieldHints)
  if (!item.node) return { definition, id: to }
  return { definition: dropped(definition, variant, item.node, to, position, slot), id: item.node }
}

// By what's selected: inside a container, else after it, where its slot takes the block.
export function insertBlock(
  kit: Kit,
  definition: Definition,
  selected: string | undefined,
  type: string,
  props?: Record<string, unknown>,
  fieldHints?: FieldHints,
): Edited | undefined {
  const place = placeFor(kit, definition, selected, type)
  if (!place) return undefined
  const node = newNode(kit, definition, type, props)
  const added = addNode(definition, place.parent, place.slot ? { ...node, slot: place.slot } : node, place.index)
  return { definition: withSuggestedBindings(kit, added, node.id, fieldHints), id: node.id }
}
