import type { Definition, TreeNode } from '@curlytail/core'
import { nodesOf } from '../../requests/nodes'

// What a change did, for its thread to say: nodes by id, and whether the widget's own fields changed.
export interface WidgetChanges {
  added: string[]
  removed: string[]
  changed: string[]
  widget: boolean
}

const nodesById = (definition: Definition) =>
  new Map(nodesOf(definition.root).map(({ children: _children, ...node }: TreeNode) => [node.id, JSON.stringify(node)]))

const overridesOf = (definition: Definition, id: string) => JSON.stringify(definition.variants?.map((variant) => variant.overrides?.[id]) ?? [])

const ownFields = ({ root: _root, variants: _variants, ...fields }: Definition) => JSON.stringify(fields)

// What a change did, by node id, and whether it changed the widget's own fields.
export function compareDefinitions(before: Definition, after: Definition): WidgetChanges {
  const was = nodesById(before)
  const now = nodesById(after)
  return {
    added: [...now.keys()].filter((id) => !was.has(id)),
    removed: [...was.keys()].filter((id) => !now.has(id)),
    changed: [...now.keys()].filter((id) => was.has(id) && (was.get(id) !== now.get(id) || overridesOf(before, id) !== overridesOf(after, id))),
    widget: ownFields(before) !== ownFields(after),
  }
}

// A change said in a line: `1 added, 2 changed, 1 removed (summary)`.
export function changesSaid({ added, changed, removed, widget }: WidgetChanges): string {
  const said = [
    added.length && `${added.length} added`,
    changed.length && `${changed.length} changed`,
    removed.length && `${removed.length} removed (${removed.join(', ')})`,
    widget && 'widget settings changed',
  ].filter(Boolean)
  return said.length ? `${said.join(', ')}.` : 'Nothing changed.'
}
