import type { Definition, Kit, TreeNode, ValueInScope } from '@curlytail/core'
import { findNode, pathTo } from '@curlytail/core/editing'
import type { AnswerPath } from './answerPaths'

export type Tried = Record<string, AnswerPath[]>

const FETCHED = /^fetch\.([a-zA-Z][a-zA-Z0-9]*)\.data(?:\.(.+))?$/

const asValue = (path: string, answered: AnswerPath, group: string): ValueInScope => ({
  path,
  type: answered.type,
  group,
  description: `e.g. ${answered.value}`,
})

function innermostRepeat(kit: Kit, definition: Definition, nodeId: string): TreeNode | undefined {
  return pathTo(definition.root, nodeId)
    .slice(0, -1)
    .map((id) => findNode(definition.root, id))
    .filter((node) => !!node && kit.blocks[node.type]?.repeats)
    .at(-1)
}

// Inside a repeat over a fetched list, its item's fields as the first item answered them: `item.title`.
function itemValues(tried: Tried, kit: Kit, definition: Definition, nodeId: string): ValueInScope[] {
  const [, name, rest] = FETCHED.exec(innermostRepeat(kit, definition, nodeId)?.bind?.items ?? '') ?? []
  if (!name || !tried[name]) return []
  const first = `fetch.${name}.data.${rest ? `${rest}.` : ''}0.`
  return tried[name]
    .filter((answered) => answered.label.startsWith(first))
    .map((answered) => asValue(`item.${answered.label.slice(first.length)}`, answered, 'item'))
}

// What the widget's fetches answered when tried, as paths to bind that `fetch.<name>.data` alone doesn't spell out: only for those it still has.
export function triedValues(tried: Tried | undefined, kit: Kit, definition: Definition, nodeId: string): ValueInScope[] {
  const kept: Tried = Object.fromEntries(Object.entries(tried ?? {}).filter(([name]) => definition.fetch?.[name]))
  const fetched = Object.values(kept).flatMap((paths) => paths.map((answered) => asValue(answered.label, answered, 'fetch')))
  return [...itemValues(kept, kit, definition, nodeId), ...fetched]
}
