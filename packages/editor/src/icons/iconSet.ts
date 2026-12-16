import type { Definition, IconSet, Kit, TreeNode } from '@curlytail/core'
import { ICON_SETS } from '@curlytail/core/icon'

export const APP = '@app'
export const ADDRESS = '@address'

export const ICON_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const basesFor = (kit: Kit) => [
  { value: APP, label: 'The app’s own' },
  ...Object.entries({ ...ICON_SETS, ...kit.iconSets }).map(([value, set]) => ({ value, label: set.label ?? value })),
  { value: ADDRESS, label: 'An address' },
]

const NAMED = ['name', 'activeName']
const namesIn = (props: Record<string, unknown> | undefined) =>
  NAMED.map((key) => props?.[key]).filter((name): name is string => typeof name === 'string' && !!name)

export function iconsUsed(widgets: readonly Definition[]): Map<string, string[]> {
  const used = new Map<string, string[]>()
  const add = (name: string, widget: string) => used.set(name, [...new Set([...(used.get(name) ?? []), widget])])
  for (const widget of widgets) {
    const icons = new Set<string>()
    const visit = (node: TreeNode) => {
      if (node.type === 'Icon' || node.type === 'IconButton') {
        icons.add(node.id)
        namesIn(node.props).forEach((name) => add(name, widget.id))
      }
      node.children?.forEach(visit)
    }
    visit(widget.root)
    for (const variant of widget.variants ?? [])
      for (const [id, override] of Object.entries(variant.overrides ?? {}))
        if (icons.has(id)) namesIn(override.props).forEach((name) => add(name, widget.id))
  }
  return new Map([...used].sort(([one], [other]) => one.localeCompare(other)))
}

export function withBase(icons: IconSet, base: string): IconSet {
  const { base: old, map, ...rest } = icons
  return { ...rest, ...(base && { base }), ...(map && base === old && { map }) }
}

function withEntry(icons: IconSet, field: 'custom' | 'map', name: string, value: string | undefined): IconSet {
  const { [name]: _replaced, ...entries } = icons[field] ?? {}
  const next = value ? { ...entries, [name]: value } : entries
  const { [field]: _field, ...rest } = icons
  return Object.keys(next).length ? { ...rest, [field]: next } : rest
}

export const withCustom = (icons: IconSet, name: string, svg?: string) => withEntry(icons, 'custom', name, svg)

export const withMap = (icons: IconSet, name: string, theirs?: string) =>
  withEntry(icons, 'map', name, theirs && theirs !== name ? theirs : undefined)
