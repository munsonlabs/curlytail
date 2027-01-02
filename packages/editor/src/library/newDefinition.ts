import type { Definition, TreeNode } from '@curlytail/core'
import { clone, freeId, slug, walk, withoutTemplate } from '@curlytail/core/editing'
import { FORMATS } from '@curlytail/core/definitions'
import { matchOf } from '../match/conditions'
import type { Rule } from '../match/conditions'

export type DefinitionKind = 'widget' | 'component'

export interface NewDefinitionOptions {
  name: string
  id?: string
  kind?: DefinitionKind
  copy?: Definition
  rules?: readonly Rule[]
  library?: readonly Definition[]
}

const BLANK_WIDGET: Omit<Definition, 'id' | 'version'> = {
  root: { id: 'root', type: 'Stack', children: [{ id: 'title', type: 'Text', props: { text: 'New widget' } }] },
}

const BLANK_COMPONENT: Omit<Definition, 'id' | 'version'> = {
  kind: 'component',
  props: { title: { type: 'string', default: 'Title' } },
  root: {
    id: 'root',
    type: 'Stack',
    children: [
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'props.title' } },
      { id: 'content', type: 'Slot' },
    ],
  },
}

const nodeIdsOf = (definitions: readonly Definition[]): Set<string> => {
  const ids = new Set<string>()
  for (const definition of definitions) walk(definition.root, (node) => ids.add(node.id))
  return ids
}

function withNewNodeIds(definition: Definition, library: readonly Definition[]): Definition {
  const next = clone(definition)
  const taken = nodeIdsOf([...library, definition])
  const renamed = new Map<string, string>()
  walk(next.root, (node: TreeNode) => {
    const id = freeId(taken, node.id)
    taken.add(id)
    renamed.set(node.id, id)
    node.id = id
  })
  const renamedId = (id: string) => renamed.get(id) ?? id
  for (const variant of next.variants ?? []) {
    if (!variant.overrides) continue
    variant.overrides = Object.fromEntries(
      Object.entries(variant.overrides).map(([id, override]) => [
        renamedId(id),
        override.order ? { ...override, order: override.order.map(renamedId) } : override,
      ]),
    )
  }
  return next
}

export function newDefinition({ name, id, kind = 'widget', copy, rules = [], library = [] }: NewDefinitionOptions): Definition {
  const free = freeId(new Set(library.map((each) => each.id)), slug(id || name) || kind)
  // A copy of a template widget's copy is a widget of the library's own, not another copy of the template's.
  const start = copy ? withNewNodeIds(withoutTemplate(copy), library) : clone(kind === 'component' ? BLANK_COMPONENT : BLANK_WIDGET)
  const { match: _, ...rest } = start as Definition
  const match = kind === 'widget' ? matchOf(rules) : []
  return { ...rest, version: FORMATS.definition.write, id: free, name: name.trim() || free, ...(match.length ? { match } : {}) }
}
