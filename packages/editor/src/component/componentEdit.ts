import type { ComponentProp, Definition, TreeNode } from '@curlytail/core'

export const PROP_TYPES: ComponentProp['type'][] = ['string', 'number', 'boolean', 'enum', 'list', 'object', 'action']

export const PROP_NAME = /^[a-zA-Z][a-zA-Z0-9]*$/

const propsOf = (draft: Definition) => (draft.props ??= {})

export function addProp(draft: Definition): string {
  let n = 1
  while (draft.props?.[`prop${n}`]) n++
  propsOf(draft)[`prop${n}`] = { type: 'string' }
  return `prop${n}`
}

export function removeProp(draft: Definition, name: string): void {
  delete draft.props?.[name]
  if (draft.props && !Object.keys(draft.props).length) delete draft.props
}

const renamedIn = (value: unknown, from: string, to: string): unknown =>
  JSON.parse(JSON.stringify(value).replace(new RegExp(`(["!])props\\.${from}(?=[".])`, 'g'), `$1props.${to}`))

export function renameProp(draft: Definition, from: string, to: string): void {
  if (from === to || !PROP_NAME.test(to) || !draft.props?.[from] || draft.props[to]) return
  draft.props = Object.fromEntries(Object.entries(draft.props).map(([name, declared]) => [name === from ? to : name, declared]))
  draft.root = renamedIn(draft.root, from, to) as TreeNode
  if (draft.variants) draft.variants = renamedIn(draft.variants, from, to) as Definition['variants']
}

export function setPropField(draft: Definition, name: string, change: Partial<ComponentProp>): void {
  const declared: Record<string, unknown> = { ...draft.props?.[name], ...change }
  for (const [key, value] of Object.entries(declared))
    if (value === undefined || value === '' || (Array.isArray(value) && !value.length) || (key === 'required' && !value)) delete declared[key]
  propsOf(draft)[name] = declared as unknown as ComponentProp
}

const walk = (node: TreeNode, visit: (node: TreeNode) => void) => {
  visit(node)
  node.children?.forEach((child) => walk(child, visit))
}

export function usedBy(widgets: readonly Definition[], id: string): Definition[] {
  return widgets.filter((widget) => {
    let uses = false
    walk(widget.root, (node) => (uses ||= node.type === id))
    return uses && widget.id !== id
  })
}

// How many uses in the library give a component's prop a value, fixed or bound: what deleting it leaves them giving nothing.
export function propSetBy(widgets: readonly Definition[], id: string, name: string): number {
  let count = 0
  for (const widget of widgets)
    walk(widget.root, (node) => {
      if (node.type === id && (node.props?.[name] !== undefined || node.bind?.[name] !== undefined)) count++
    })
  return count
}
