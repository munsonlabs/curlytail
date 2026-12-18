import type { Definition } from '@curlytail/core'
import { isComponent } from '@curlytail/core/editing'
import { starterComponents } from '@curlytail/core/starter'
import { usedBy } from '../component/componentEdit'
import { matchSummary } from '../match/describeMatch'

export interface ListedWidget {
  widget: Definition
  suffix?: string
  icon: string
}

export interface WidgetGroup {
  id: 'widgets' | 'components' | 'starter'
  label: string
  items: ListedWidget[]
}

interface ListedWith {
  kept: Record<string, string>
  shadowed: ReadonlyMap<string, Definition>
}

const STARTER = new Set(starterComponents.map((component) => component.id))
const named = (widgets: readonly Definition[]) => new Intl.ListFormat('en').format(widgets.map((widget) => widget.name ?? widget.id))

function listedWidget(widget: Definition, { kept, shadowed }: ListedWith): ListedWidget {
  if (kept[widget.id]) return { widget, suffix: `part of the page: ${kept[widget.id]}`, icon: 'i-lucide-lock' }
  const first = shadowed.get(widget.id)
  if (first) return { widget, suffix: `never picked: ${first.name ?? first.id} first`, icon: 'i-lucide-eye-off' }
  return { widget, suffix: matchSummary(widget.match), icon: 'i-lucide-layout-template' }
}

function listedComponent(component: Definition, widgets: readonly Definition[]): ListedWidget {
  const users = usedBy(widgets, component.id).length
  return { widget: component, suffix: users ? `used by ${users}` : 'unused', icon: 'i-lucide-puzzle' }
}

export function widgetGroups(widgets: readonly Definition[], listedWith: ListedWith): WidgetGroup[] {
  const plain = widgets.filter((widget) => !isComponent(widget))
  const own = widgets.filter((widget) => isComponent(widget) && !STARTER.has(widget.id))
  const starter = widgets.filter((widget) => isComponent(widget) && STARTER.has(widget.id))
  const groups: WidgetGroup[] = [
    { id: 'widgets', label: `Widgets · ${plain.length}`, items: plain.map((widget) => listedWidget(widget, listedWith)) },
    { id: 'components', label: `Components · ${own.length}`, items: own.map((component) => listedComponent(component, widgets)) },
    { id: 'starter', label: `Starter components · ${starter.length}`, items: starter.map((component) => listedComponent(component, widgets)) },
  ]
  return groups.filter((group) => group.items.length)
}

// A component still drawn would leave the widgets drawing it with a block they can't draw.
export function deleteRefusal(widget: Definition, widgets: readonly Definition[]): string | undefined {
  const users = isComponent(widget) ? usedBy(widgets, widget.id) : []
  return users.length ? `Still in ${named(users)}: take it out first.` : undefined
}
