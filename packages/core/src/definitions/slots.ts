import type { BlockSpec, SlotRule, TreeNode } from '../types'

type Slotted = Pick<BlockSpec, 'slots'> | undefined

const DEFAULT_SLOT = 'default'

export const slotOf = (child: TreeNode): string => child.slot || DEFAULT_SLOT

const slotRule = (spec: Slotted, slot: string | undefined): SlotRule | undefined => spec?.slots?.[slot || DEFAULT_SLOT]

// The default is where a child naming none goes, so it's never a name a child gives.
export const slotNames = (spec: Slotted): string[] => Object.keys(spec?.slots ?? {}).filter((name) => name !== DEFAULT_SLOT)

export function slotAccepts(spec: Slotted, slot: string | undefined, type: string): boolean {
  const accepts = slotRule(spec, slot)?.accepts
  return !accepts || accepts.includes(type)
}

export function slotHasRoom(spec: Slotted, slot: string | undefined, count: number): boolean {
  const max = slotRule(spec, slot)?.max
  return max === undefined || count < max
}

export function childrenBySlot(children: readonly TreeNode[]): Record<string, TreeNode[]> {
  const groups: Record<string, TreeNode[]> = {}
  for (const child of children) (groups[slotOf(child)] ??= []).push(child)
  return groups
}
