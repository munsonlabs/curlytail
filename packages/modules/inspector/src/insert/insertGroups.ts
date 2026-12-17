import type { Definition, Kit } from '@curlytail/core'
import { isComponent } from '@curlytail/core/editing'
import type { InsertGroup, InsertItem } from '@curlytail/pegboard/drag'
import { addableBlocks } from '../model/blocks'
import type { AddableBlock } from '../model/blocks'

export interface BlockItem extends InsertItem {
  type: string
  props?: Record<string, unknown>
}

const BUILT_IN = [
  { label: 'Layout', types: ['Stack', 'Box', 'Card', 'Grid', 'Carousel', 'Repeat', 'Region'] },
  { label: 'Content', types: ['Text', 'Time', 'Image', 'Avatar', 'Icon', 'Badge', 'Rating', 'Progress', 'Divider', 'Spacer'] },
  { label: 'Actions', types: ['Button', 'Link', 'IconButton'] },
  { label: 'Embed', types: ['Widget', 'Slot'] },
]

const itemOf = ({ type, label, icon, description }: AddableBlock): BlockItem => ({ key: type, type, label, icon, description, drag: { block: type } })

// The built-ins by kind, the kit's own in the groups they name (else This kit), the library's components, and its other
// widgets, each a Widget block drawing it, once the kit has one.
export function insertGroups(kit: Kit, definition: Definition | undefined, widgets: readonly Definition[]): InsertGroup<BlockItem>[] {
  const all = addableBlocks(kit, definition)
  const builtIn = new Set(BUILT_IN.flatMap((group) => group.types))
  const components = new Set(widgets.filter(isComponent).map((component) => component.id))
  const own = all.filter((block) => !builtIn.has(block.type) && !components.has(block.type))
  const kitGroups = [...new Set(own.flatMap((block) => (block.group ? [block.group] : [])))]
  const others = kit.blocks.Widget
    ? widgets
        .filter((widget) => !isComponent(widget) && widget.id !== definition?.id)
        .map((widget) => ({
          key: `widget:${widget.id}`,
          type: 'Widget',
          props: { widget: widget.id },
          label: widget.name ?? widget.id,
          icon: 'i-lucide-layout-template',
          drag: { block: 'Widget', props: { widget: widget.id } },
        }))
    : []
  return [
    ...BUILT_IN.map((group) => ({
      label: group.label,
      items: all.filter((block) => group.types.includes(block.type) && block.type !== 'Widget').map(itemOf),
    })),
    ...kitGroups.map((label) => ({ label, items: own.filter((block) => block.group === label).map(itemOf) })),
    { label: 'This kit', items: own.filter((block) => !block.group).map(itemOf) },
    { label: 'Components', items: all.filter((block) => components.has(block.type)).map(itemOf) },
    { label: 'Widgets', hint: 'Drawn inside this one.', items: others },
  ].filter((group) => group.items.length)
}
