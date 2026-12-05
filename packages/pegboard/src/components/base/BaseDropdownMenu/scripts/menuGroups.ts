import type { BaseMenuItem, BaseMenuItems } from '../../../../types/base'

export function menuGroups(items: BaseMenuItems | undefined): BaseMenuItem[][] {
  if (!items?.length) return []
  const groups = Array.isArray(items[0]) ? (items as BaseMenuItem[][]) : [items as BaseMenuItem[]]
  return groups.filter((group) => group.length)
}
