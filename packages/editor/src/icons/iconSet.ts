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

const iconProps = (kit: Kit, type: string) =>
  Object.entries(kit.blocks[type]?.props ?? {}).flatMap(([prop, spec]) => (spec.format === 'icon' ? [prop] : []))
const namesIn = (props: Record<string, unknown> | undefined, named: readonly string[]) =>
  named.map((key) => props?.[key]).filter((name): name is string => typeof name === 'string' && !!name)

// Each icon a widget names, from any prop that's an icon (`format: 'icon'`), its variants' too, with the widgets naming it.
export function iconsUsed(widgets: readonly Definition[], kit: Kit): Map<string, string[]> {
  const used = new Map<string, string[]>()
  const add = (name: string, widget: string) => used.set(name, [...new Set([...(used.get(name) ?? []), widget])])
  for (const widget of widgets) {
    const types = new Map<string, string>()
    const visit = (node: TreeNode) => {
      types.set(node.id, node.type)
      namesIn(node.props, iconProps(kit, node.type)).forEach((name) => add(name, widget.id))
      node.children?.forEach(visit)
    }
    visit(widget.root)
    for (const variant of widget.variants ?? [])
      for (const [id, override] of Object.entries(variant.overrides ?? {}))
        namesIn(override.props, iconProps(kit, types.get(id) ?? '')).forEach((name) => add(name, widget.id))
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
