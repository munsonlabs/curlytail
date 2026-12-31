import type { Definition, Kit, PropSpec, ValueInScope } from '@curlytail/core'
import { clone, findNode, isBuiltinSource, valuesInScope } from '@curlytail/core/editing'
import { isBuiltIn } from './blocks'
import type { FieldHints } from '../types'

// A built-in block's props say nothing of which field they want (`src`, `items`), so each is given the names that fit.
const HINTS: Record<string, Record<string, RegExp[]>> = {
  Text: { text: [/^(title|headline)$/, /title|headline/, /^name$/] },
  Button: { label: [/^(label|cta)$/, /label/] },
  Link: { href: [/^(url|href|link)$/, /url|link/], text: [/^(title|headline)$/, /title|headline/] },
  Image: { src: [/^(image|photo|picture)$/, /image|photo|picture|thumb/], alt: [/^(title|headline|caption|alt)$/, /title|caption/] },
  Repeat: { items: [/^(items|list|entries)$/, /./] },
  Time: { value: [/^(published|date|time|updated)$/, /published|date|time|updated/] },
  Avatar: { src: [/^(avatar|photo|picture|image)$/, /avatar|photo|picture/], name: [/^(name|author|by)$/, /name|author/] },
  Badge: { text: [/^(section|label|tag|category)$/, /section|label|tag|category/] },
  Rating: { value: [/^(rating|stars|score)$/, /rating|stars|score/] },
  Progress: { value: [/^(progress|percent|done)$/, /progress|percent/], label: [/^(label|title)$/] },
}

const lastKey = (path: string) => path.split('.').at(-1) ?? path

const escaped = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// An app names its lists and headlines its own way, so its names come first.
function hintsFor(type: string, fieldHints: FieldHints | undefined): Record<string, RegExp[]> {
  const hints = { ...HINTS[type] }
  for (const [prop, names] of Object.entries(fieldHints?.[type] ?? {}))
    hints[prop] = [new RegExp(`^(${names.map(escaped).join('|')})$`), ...(hints[prop] ?? [])]
  return hints
}

// By name for a kit's own block or a component, whose props are named for their fields; by its hints for a built-in.
function candidates(values: readonly ValueInScope[], prop: string, spec: PropSpec, hints: RegExp[] | undefined): ValueInScope[] {
  const fits = values.filter((value) => value.type !== 'action' && value.type !== 'any' && spec.accepts?.includes(value.type))
  if (!hints) return fits.filter((value) => lastKey(value.path) === prop)
  for (const hint of hints) {
    const hinted = fits.filter((value) => hint.test(lastKey(value.path)))
    if (hinted.length) return hinted
  }
  return []
}

export function suggestBindings(kit: Kit, definition: Definition, id: string, fieldHints?: FieldHints): Record<string, string> {
  const node = findNode(definition.root, id)
  const spec = node && kit.blocks[node.type]
  if (!node || !spec) return {}
  // Curlytail's own sources (`screen.*`) are for rules, never a block's data guessed by a prop's name.
  const values = valuesInScope(kit, definition, id).filter((value) => !isBuiltinSource(value.path.split('.')[0]!))
  const hints = isBuiltIn(node.type) ? hintsFor(node.type, fieldHints) : undefined
  const bound: Record<string, string> = {}
  for (const [prop, propSpec] of Object.entries(spec.props)) {
    if (!propSpec.accepts?.length || node.props?.[prop] !== undefined || node.bind?.[prop]) continue
    const found = candidates(values, prop, propSpec, hints ? (hints[prop] ?? []) : undefined)
    // Never a boolean by a guess: only one named for the prop.
    const path = found.find((value) => value.type !== 'boolean' || lastKey(value.path) === prop)?.path
    if (path) bound[prop] = path
  }
  return bound
}

export function withSuggestedBindings(kit: Kit, definition: Definition, id: string, fieldHints?: FieldHints): Definition {
  const bound = suggestBindings(kit, definition, id, fieldHints)
  if (!Object.keys(bound).length) return definition
  const next = clone(definition)
  const node = findNode(next.root, id)!
  node.bind = { ...node.bind, ...bound }
  return next
}
