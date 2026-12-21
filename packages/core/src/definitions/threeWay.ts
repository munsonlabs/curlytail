import type { TemplateChange, TemplateClash, TemplateComparison, TemplateSide } from '../types'
import { hasNode, hasVariant, idKey, keyOf, nodeType, sameValue, spotOf } from './units'
import type { Spot, Units } from './units'

type Source = 'base' | TemplateSide
type Three = Record<Source, Units>

interface Removal {
  clash: TemplateClash
  by: TemplateSide
  nodes: Set<string>
  variant?: string
}

interface Placed {
  nodes: Set<string>
  variants: Set<string>
}

interface Compared extends TemplateComparison {
  removals: Removal[]
  placed: Record<TemplateSide, Placed>
}

const SIDES: readonly TemplateSide[] = ['library', 'template']
const otherSide = (side: TemplateSide): TemplateSide => (side === 'library' ? 'template' : 'library')
const SIDE_WORDS: Record<TemplateSide, string> = { library: 'this library', template: 'the template' }

const nodeIds = (units: Units): string[] => [units.root, ...units.parents.keys()]
const allKeys = (three: Three): Set<string> => new Set([three.base, three.library, three.template].flatMap((units) => [...units.values.keys()]))
const placeKey = (variant: string | null, node: string | null): string => keyOf({ variant, node, field: 'place', name: null })

// On a tie, what came up is what moved, as a node is most often dragged up.
function keptInOrder(before: readonly string[], after: readonly string[]): Set<string> {
  const longest = Array.from({ length: before.length + 1 }, () => Array.from({ length: after.length + 1 }, () => 0))
  for (let i = before.length - 1; i >= 0; i--)
    for (let j = after.length - 1; j >= 0; j--)
      longest[i]![j] = before[i] === after[j] ? longest[i + 1]![j + 1]! + 1 : Math.max(longest[i + 1]![j]!, longest[i]![j + 1]!)
  const kept = new Set<string>()
  for (let i = 0, j = 0; i < before.length && j < after.length;) {
    if (before[i] === after[j]) {
      kept.add(before[i]!)
      i++
      j++
    } else if (longest[i + 1]![j]! > longest[i]![j + 1]!) i++
    else j++
  }
  return kept
}

function placedOn(base: Units, side: Units): Placed {
  const nodes = new Set<string>()
  for (const [parent, ids] of side.children) {
    const stayed = (list: readonly string[]) => list.filter((id) => base.parents.get(id) === parent && side.parents.get(id) === parent)
    const kept = keptInOrder(stayed(base.children.get(parent) ?? []), stayed(ids))
    for (const id of ids) if (!kept.has(id)) nodes.add(id)
  }
  const shared = (list: readonly string[]) => list.filter((id) => base.variants.includes(id) && side.variants.includes(id))
  const kept = keptInOrder(shared(base.variants), shared(side.variants))
  return { nodes, variants: new Set(side.variants.filter((id) => !kept.has(id))) }
}

function nodeWords(three: Three, id: string): string {
  const sides = [three.library, three.template, three.base]
  const named = sides.map((units) => units.words?.get(id)).find((each) => each !== undefined)
  if (named) return named
  const type = sides.map((units) => nodeType(units, id)).find((each) => typeof each === 'string')
  return type ? `${type} "${id}"` : `"${id}"`
}

const NAMED_WORDS: Record<string, (name: string) => string> = {
  props: (name) => `"${name}"`,
  bind: (name) => `"${name}" binding`,
  on: (name) => `"${name}" action`,
  style: (name) => `"${name}" style`,
  bindStyle: (name) => `bound "${name}" style`,
  vars: (name) => `"${name}" token`,
  state: (name) => `"${name}" state`,
  fetch: (name) => `"${name}" fetch`,
  span: (name) => `width at ${name}`,
  rows: (name) => `height at ${name}`,
  fill: (name) => ({ take: 'items taken', where: 'rules', widgets: 'widgets' })[name] ?? `"${name}" fill`,
  widths: (name) => `width of "${name}"`,
}
const WHOLE_WORDS: Record<string, string> = {
  if: 'condition',
  styleWhen: 'style rules',
  when: 'rule',
  type: 'block',
  hidden: 'hiding',
  match: 'pages it’s for',
  repeat: 'repeating',
}

function spotWords(three: Three, { variant, node, field, name }: Spot): string {
  const named = name === null ? (WHOLE_WORDS[field] ?? field) : (NAMED_WORDS[field]?.(name) ?? `${field} "${name}"`)
  const what = node === null && variant === null && field === 'props' && name !== null ? `"${name}" prop` : named
  if (node !== null) return `${nodeWords(three, node)}'s ${what}${variant === null ? '' : ` in variant "${variant}"`}`
  return variant === null ? `the ${what}` : `variant "${variant}"'s ${what}`
}

const where = ({ variant, node, field, name }: Spot): Pick<TemplateChange, 'node' | 'variant' | 'field'> => ({
  ...(node !== null && { node }),
  ...(variant !== null && { variant }),
  ...(field !== 'id' && { field: name === null ? field : `${field}.${name}` }),
})

function valueWords(value: unknown): string {
  if (value === undefined) return 'nothing'
  const text = JSON.stringify(value)
  return text.length > 40 ? `${text.slice(0, 39)}…` : text
}

function placeWords(three: Three, side: TemplateSide, spot: Pick<Spot, 'variant' | 'node'>): string {
  const units = three[side]
  if (spot.node === null) {
    const after = units.variants[units.variants.indexOf(spot.variant!) - 1]
    return after ? `After variant "${after}"` : 'First of the variants'
  }
  const parent = units.parents.get(spot.node)!
  const siblings = units.children.get(parent) ?? []
  const after = siblings[siblings.indexOf(spot.node) - 1]
  return after ? `In ${nodeWords(three, parent)}, after ${nodeWords(three, after)}` : `First in ${nodeWords(three, parent)}`
}

function placeOf(units: Units, spot: Pick<Spot, 'variant' | 'node'>): string {
  if (spot.node === null) return JSON.stringify([units.variants[units.variants.indexOf(spot.variant!) - 1]])
  const parent = units.parents.get(spot.node)
  const siblings = units.children.get(parent ?? '') ?? []
  return JSON.stringify([parent, siblings[siblings.indexOf(spot.node) - 1]])
}

function sideChanges(three: Three, side: TemplateSide, placed: Placed): TemplateChange[] {
  const { base } = three
  const units = three[side]
  const changes: TemplateChange[] = []
  for (const key of new Set([...base.values.keys(), ...units.values.keys()])) {
    const before = base.values.get(key)
    const after = units.values.get(key)
    if (sameValue(before, after)) continue
    const spot = spotOf(key)
    const thing = spot.node === null ? `variant "${spot.variant}"` : nodeWords(three, spot.node)
    if (spot.field === 'id' && spot.name === null) {
      const kind = before === undefined ? 'added' : 'removed'
      changes.push({ kind, ...where(spot), says: `${kind === 'added' ? 'Added' : 'Took out'} ${thing}` })
      continue
    }
    if (spot.node !== null && !(hasNode(base, spot.node) && hasNode(units, spot.node))) continue
    if (spot.variant !== null && !(hasVariant(base, spot.variant) && hasVariant(units, spot.variant))) continue
    changes.push({ kind: 'changed', ...where(spot), says: `Changed ${spotWords(three, spot)} from ${valueWords(before)} to ${valueWords(after)}` })
  }
  for (const node of placed.nodes) if (hasNode(base, node)) changes.push({ kind: 'moved', node, says: `Moved ${nodeWords(three, node)}` })
  for (const variant of placed.variants) if (hasVariant(base, variant)) changes.push({ kind: 'moved', variant, says: `Moved variant "${variant}"` })
  return changes
}

function touchedOn(base: Units, side: Units, placed: Placed): { nodes: Set<string>; variants: Set<string> } {
  const nodes = new Set(placed.nodes)
  const variants = new Set(placed.variants)
  for (const key of new Set([...base.values.keys(), ...side.values.keys()])) {
    if (sameValue(base.values.get(key), side.values.get(key))) continue
    const spot = spotOf(key)
    if (spot.node !== null) nodes.add(spot.node)
    if (spot.variant !== null) variants.add(spot.variant)
  }
  return { nodes, variants }
}

function subtree(units: Units, id: string): string[] {
  return [id, ...(units.children.get(id) ?? []).flatMap((child) => subtree(units, child))]
}

const removalClash = (three: Three, by: TemplateSide, thing: Pick<TemplateClash, 'node' | 'variant'>, words: string): TemplateClash => {
  const said = { [by]: 'Taken out', [otherSide(by)]: 'Kept, as changed' } as Record<TemplateSide, string>
  const id = idKey(thing.variant ?? null, thing.node ?? null)
  const says = `${SIDE_WORDS[by].replace(/^./, (first) => first.toUpperCase())} took out ${words}, which ${SIDE_WORDS[otherSide(by)]} changed`
  return { id, kind: 'removed', ...thing, says, template: said.template, library: said.library }
}

function removalsOf(three: Three, placed: Record<TemplateSide, Placed>): Removal[] {
  const removals: Removal[] = []
  for (const by of SIDES) {
    const remover = three[by]
    const keeper = three[otherSide(by)]
    const touched = touchedOn(three.base, keeper, placed[otherSide(by)])
    for (const id of nodeIds(three.base)) {
      const parent = three.base.parents.get(id)
      if (hasNode(remover, id) || !hasNode(keeper, id)) continue
      if (parent !== undefined && !hasNode(remover, parent) && hasNode(keeper, parent)) continue
      const nodes = new Set([...subtree(three.base, id), ...subtree(keeper, id)].filter((each) => !hasNode(remover, each)))
      if ([...nodes].some((each) => touched.nodes.has(each)))
        removals.push({ by, nodes, clash: removalClash(three, by, { node: id }, nodeWords(three, id)) })
    }
    for (const variant of three.base.variants)
      if (!hasVariant(remover, variant) && hasVariant(keeper, variant) && touched.variants.has(variant))
        removals.push({ by, nodes: new Set(), variant, clash: removalClash(three, by, { variant }, `variant "${variant}"`) })
  }
  return removals
}

const covering = (removals: readonly Removal[], spot: Pick<Spot, 'variant' | 'node'>): Removal | undefined =>
  removals.find((removal) => (removal.variant === undefined ? spot.node !== null && removal.nodes.has(spot.node) : spot.variant === removal.variant))

function compare(three: Three): Compared {
  const placed = { library: placedOn(three.base, three.library), template: placedOn(three.base, three.template) }
  const removals = removalsOf(three, placed)
  const clashes = removals.map((removal) => removal.clash)
  const bothPlaced = (kind: keyof Placed, there: (units: Units, id: string) => boolean, at: (id: string) => Pick<Spot, 'variant' | 'node'>) => {
    for (const id of placed.library[kind]) {
      const spot = at(id)
      if (!placed.template[kind].has(id) || !there(three.library, id) || !there(three.template, id) || covering(removals, spot)) continue
      if (placeOf(three.library, spot) === placeOf(three.template, spot)) continue
      const words = spot.node === null ? `variant "${id}"` : nodeWords(three, id)
      clashes.push({
        id: placeKey(spot.variant, spot.node),
        kind: 'moved',
        ...(spot.node === null ? { variant: id } : { node: id }),
        says: `Both moved ${words}`,
        template: placeWords(three, 'template', spot),
        library: placeWords(three, 'library', spot),
      })
    }
  }
  bothPlaced('nodes', hasNode, (node) => ({ variant: null, node }))
  bothPlaced('variants', hasVariant, (variant) => ({ variant, node: null }))
  for (const key of allKeys(three)) {
    const spot = spotOf(key)
    if ((spot.field === 'id' && spot.name === null) || covering(removals, spot)) continue
    const [base, library, template] = [three.base, three.library, three.template].map((units) => units.values.get(key))
    if (sameValue(library, base) || sameValue(template, base) || sameValue(library, template)) continue
    clashes.push({
      id: key,
      kind: 'changed',
      ...where(spot),
      says: `Both changed ${spotWords(three, spot)}`,
      template: valueWords(template),
      library: valueWords(library),
    })
  }
  return {
    template: sideChanges(three, 'template', placed.template),
    library: sideChanges(three, 'library', placed.library),
    clashes,
    removals,
    placed,
  }
}

export function compareUnits(base: Units, library: Units, template: Units): TemplateComparison {
  const { template: theirs, library: ours, clashes } = compare({ base, library, template })
  return { template: theirs, library: ours, clashes }
}

function arrange(lists: Record<Source, readonly string[]>, from: (id: string) => Source | undefined): string[] {
  const list = lists.base.filter((id) => from(id) === 'base')
  for (const side of SIDES)
    lists[side].forEach((id, at) => {
      if (from(id) !== side) return
      const before = lists[side]
        .slice(0, at)
        .reverse()
        .find((each) => list.includes(each))
      list.splice(before === undefined ? 0 : list.indexOf(before) + 1, 0, id)
    })
  return list
}

// What a key holds after the merge, undefined for nothing.
function mergedValue(three: Three, key: string, removal: Removal | undefined, pick: (id: string) => TemplateSide): unknown {
  if (removal) {
    if (pick(removal.clash.id) === removal.by) return undefined
    return three[otherSide(removal.by)].values.get(key)
  }
  const [was, ours, theirs] = [three.base, three.library, three.template].map((units) => units.values.get(key))
  if (sameValue(ours, was)) return theirs
  if (sameValue(theirs, was) || sameValue(ours, theirs) || pick(key) === 'library') return ours
  return theirs
}

// Merged, and the clashes it was merged over, each the library's unless `picks` says the template's.
export function mergeUnits(
  base: Units,
  library: Units,
  template: Units,
  picks: Readonly<Record<string, TemplateSide>> = {},
): { units: Units; clashes: TemplateClash[] } {
  const three: Three = { base, library, template }
  const { clashes, removals, placed } = compare(three)
  const clashIds = new Set(clashes.map((clash) => clash.id))
  const pick = (id: string): TemplateSide => picks[id] ?? 'library'

  const values = new Map<string, unknown>()
  for (const key of allKeys(three)) {
    const value = mergedValue(three, key, covering(removals, spotOf(key)), pick)
    if (value !== undefined) values.set(key, value)
  }

  const sourceOf = (spot: Pick<Spot, 'variant' | 'node'>, kind: keyof Placed, id: string): Source => {
    const removal = covering(removals, spot)
    if (removal) return otherSide(removal.by)
    const by = SIDES.filter((side) => placed[side][kind].has(id))
    const key = placeKey(spot.variant, spot.node)
    if (by.length === 2) return clashIds.has(key) ? pick(key) : 'library'
    return by[0] ?? 'base'
  }

  const present = (id: string) => values.has(idKey(null, id))
  const root = three.library.root === three.base.root ? three.template.root : three.library.root
  const nodes = [...new Set([three.library, three.template, three.base].flatMap(nodeIds))].filter(present)
  const nodeSource = new Map(nodes.map((id) => [id, sourceOf({ variant: null, node: id }, 'nodes', id)]))
  const parentOf = (id: string) => three[nodeSource.get(id)!].parents.get(id)
  const children = new Map<string, string[]>()
  for (const parent of nodes) {
    const lists = {
      base: three.base.children.get(parent) ?? [],
      library: three.library.children.get(parent) ?? [],
      template: three.template.children.get(parent) ?? [],
    }
    const list = arrange(lists, (id) => (id !== root && present(id) && parentOf(id) === parent ? nodeSource.get(id) : undefined))
    if (list.length || [three.base, three.library, three.template].some((units) => units.children.has(parent))) children.set(parent, list)
  }

  const variants = arrange({ base: three.base.variants, library: three.library.variants, template: three.template.variants }, (id) =>
    values.has(idKey(id, null)) ? sourceOf({ variant: id, node: null }, 'variants', id) : undefined,
  )
  for (const [key, value] of values) {
    const { variant, node, field, name } = spotOf(key)
    if (variant === null || node === null) continue
    if (!present(node)) values.delete(key)
    else if (field === 'order' && name === null && Array.isArray(value))
      values.set(
        key,
        value.filter((id) => children.get(node)?.includes(id)),
      )
  }
  return { units: { values, root, children, parents: new Map(), variants }, clashes }
}
