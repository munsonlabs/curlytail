import { menuGroups } from './menuGroups'
import type { BaseMenuItem, BaseMenuItems } from '../../../../types/base'

/**
 * A menu's groups as a sheet lists them. A sheet has no room for a submenu to open beside it, so a submenu's items
 * follow its name, a group of their own.
 */
export function sheetGroups(items: BaseMenuItems | undefined): BaseMenuItem[][] {
  return menuGroups(items).flatMap((group) => {
    const groups: BaseMenuItem[][] = [[]]
    for (const item of group) {
      if (!item.children?.length) {
        groups.at(-1)!.push(item)
        continue
      }
      const [first = [], ...rest] = sheetGroups(item.children)
      groups.push([{ type: 'label', label: item.label, icon: item.icon }, ...first], ...rest, [])
    }
    return groups.filter((part) => part.length)
  })
}
