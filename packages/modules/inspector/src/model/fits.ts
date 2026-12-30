import type { Definition, Kit } from '@curlytail/core'
import { findNode, parentOf, slotAccepts, slotHasRoom, slotNames } from '@curlytail/core/editing'
import type { DropPosition } from '../types'

function slotsFor(kit: Kit, definition: Definition, id: string): string[] {
  const parent = parentOf(definition.root, id)
  return parent ? slotNames(kit.blocks[parent.type]) : []
}

// The slots of its container that take it, the default first (`undefined`); none when the container has no named ones.
export function slotChoices(kit: Kit, definition: Definition, id: string): (string | undefined)[] {
  const node = findNode(definition.root, id)
  const parent = parentOf(definition.root, id)
  const slots = slotsFor(kit, definition, id)
  if (!node || !parent || !slots.length) return []
  return [undefined, ...slots].filter((slot) => slotAccepts(kit.blocks[parent.type], slot, node.type))
}

// `moving` is a node moved within the container, so it doesn't count against the slot's room.
export function fitsIn(kit: Kit, definition: Definition, parent: string, slot: string | undefined, type: string, moving?: string): boolean {
  const container = findNode(definition.root, parent)
  const spec = container && kit.blocks[container.type]
  if (!container || !spec?.container) return false
  const there = (container.children ?? []).filter((child) => (child.slot || undefined) === (slot || undefined) && child.id !== moving)
  return slotAccepts(spec, slot, type) && slotHasRoom(spec, slot, there.length)
}

export function fitsAt(kit: Kit, definition: Definition, to: string, position: DropPosition, type: string, moving?: string): boolean {
  if (position === 'inside') return fitsIn(kit, definition, to, undefined, type, moving)
  const parent = parentOf(definition.root, to)
  return !!parent && fitsIn(kit, definition, parent.id, findNode(definition.root, to)?.slot, type, moving)
}
