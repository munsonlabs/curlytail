import { isComponent, matchDefinition } from '@curlytail/core/editing'
import type { Definition, TreeNode } from '@curlytail/core'
import type { FeedSummary } from '@munsonlabs/feedshape'
import type { LibraryScore } from '../types/index'
import { nodesOf } from './nodes'

// Whether a set of widgets is a good library for some data, worked out without drawing: the samples nothing draws, the
// pieces several widgets repeat where a component would do, the parts drawn twice, and a score to compare builds with.

const read = (sample: unknown, path: string) =>
  path.split('.').reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], sample)

// Where a sample says its type: `type`, or the `type` of something it holds (`entry.type`).
const typePaths = (sample: unknown): string[] =>
  Object.entries((sample as Record<string, unknown> | null) ?? {}).flatMap(([key, value]) => {
    if (key === 'type' && typeof value === 'string') return ['type']
    return typeof (value as { type?: unknown } | null)?.type === 'string' ? [`${key}.type`] : []
  })

// The one of `values` there's most of, the earliest of those that tie.
function mostCommon(values: string[]): string | undefined {
  const counts = new Map<string, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0]
}

// The field that says what a sample is: the `type` most samples have; with none, the first field the feed switches on
// that every sample has.
export const kindField = (samples: readonly unknown[], feed?: FeedSummary): string | undefined =>
  mostCommon(samples.flatMap(typePaths)) ?? feed?.fields.find(({ path }) => samples.every((sample) => read(sample, path) != null))?.path

const uncovered = (samples: readonly unknown[], widgets: readonly Definition[]) => samples.filter((sample) => !matchDefinition(sample, [...widgets]))

function countByKind(samples: readonly unknown[], kind: string | undefined): Map<string, number> {
  const counts = new Map<string, number>()
  for (const sample of samples) {
    const value = kind ? String(read(sample, kind)) : 'sample'
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return counts
}

// The samples nothing draws, a line for each kind of them.
export function coverageAdvice(samples: readonly unknown[], widgets: readonly Definition[], kind?: string): string[] {
  const named = (value: string, count: number) => (kind ? `${count} of the samples whose "${kind}" is "${value}"` : `${count} of the samples`)
  return [...countByKind(uncovered(samples, widgets), kind)].map(
    ([value, count]) => `Nothing draws ${named(value, count)}: make a widget whose match takes them, or widen one's`,
  )
}

const shapeOf = (node: TreeNode): string => JSON.stringify([node.type, node.bind ?? {}, (node.children ?? []).map(shapeOf)])
const sizeOf = (node: TreeNode): number => 1 + (node.children ?? []).reduce((sum, child) => sum + sizeOf(child), 0)
const isBound = (node: TreeNode): boolean => Object.keys(node.bind ?? {}).length > 0 || (node.children ?? []).some(isBound)

// A piece worth a component: a few blocks together, reading the data.
const MIN_PIECE = 3
const isPiece = (node: TreeNode) => sizeOf(node) >= MIN_PIECE && isBound(node)

interface Piece {
  node: TreeNode
  shape: string
  widgets: Set<string>
}

// Every piece under a widget's root, never the root: a whole widget isn't a component of another.
function piecesIn(widget: Definition) {
  const under = (node: TreeNode): { widget: string; node: TreeNode }[] =>
    (node.children ?? []).flatMap((child) => [...(isPiece(child) ? [{ widget: widget.id, node: child }] : []), ...under(child)])
  return under(widget.root)
}

// The pieces more than one widget has, the largest first, a piece inside a repeated one left out.
function repeatedPieces(widgets: readonly Definition[]): Piece[] {
  const byShape = new Map<string, Piece>()
  for (const piece of widgets.filter((widget) => !isComponent(widget)).flatMap(piecesIn)) {
    const shape = shapeOf(piece.node)
    const found = byShape.get(shape) ?? byShape.set(shape, { node: piece.node, shape, widgets: new Set() }).get(shape)!
    found.widgets.add(piece.widget)
  }
  const repeated = [...byShape.values()].filter((piece) => piece.widgets.size > 1).sort((a, b) => sizeOf(b.node) - sizeOf(a.node))
  // Its own parts repeat wherever it does: one line for the piece says it.
  return repeated.filter((piece) => !repeated.some((larger) => larger !== piece && larger.shape.includes(piece.shape)))
}

export function repetitionAdvice(widgets: readonly Definition[]): string[] {
  return repeatedPieces(widgets).map(
    ({ node, widgets: holders }) =>
      `${[...holders].map((id) => `"${id}"`).join(' and ')} each have the same piece (the ${node.type} "${node.id}" and what's in it): make it a component, before them, and use it in each`,
  )
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const isBoundAlike = (a: TreeNode, b: TreeNode) => a.id !== b.id && a.type === b.type && Object.keys(a.bind ?? {}).length > 0 && same(a.bind, b.bind)

// A part drawn twice, one copy switched on by the test that picks a variant: a lead's large picture beside the row's
// small one, shown by an "if" on the lead's class.
function splitParts(widgets: readonly Definition[]) {
  return widgets.flatMap((widget) => {
    const nodes = nodesOf(widget.root)
    const picked = (widget.variants ?? []).filter((variant) => variant.when?.if !== undefined)
    return nodes.flatMap((node) => {
      const variant = node.if !== undefined && picked.find((one) => same(one.when!.if, node.if))
      const twin = variant && nodes.find((other) => isBoundAlike(node, other))
      return variant && twin ? [{ widget: widget.id, node: node.id, twin: twin.id, variant: variant.id }] : []
    })
  })
}

export function splitAdvice(widgets: readonly Definition[]): string[] {
  return splitParts(widgets).map(
    ({ widget, node, twin, variant }) =>
      `"${widget}": "${node}" and "${twin}" draw the same thing, and "${node}" is shown by the "if" that picks the variant "${variant}": where one of them could do both, keep one and have the variants resize it, reorder it (its parent's "order", "direction") or hide it, so each variant says all of how it's drawn`,
  )
}

const usesOf = (node: TreeNode, components: Set<string>): number =>
  (components.has(node.type) ? 1 : 0) + (node.children ?? []).reduce((sum, child) => sum + usesOf(child, components), 0)

// A library scored for some data, to compare one build with another.
export function scoreLibrary(widgets: readonly Definition[], samples: readonly unknown[], kind?: string): LibraryScore {
  const components = new Set(widgets.filter(isComponent).map((widget) => widget.id))
  const kinds = countByKind(samples, kind)
  const missing = uncovered(samples, widgets)
  const missed = countByKind(missing, kind)
  return {
    widgets: widgets.length - components.size,
    components: components.size,
    componentUses: widgets.reduce((sum, widget) => sum + usesOf(widget.root, components), 0),
    variants: widgets.reduce((sum, widget) => sum + (widget.variants?.length ?? 0), 0),
    samplesDrawn: samples.length - missing.length,
    samples: samples.length,
    kindsDrawn: [...kinds.keys()].filter((value) => !missed.has(value)).length,
    kinds: kinds.size,
    repeatedPieces: repeatedPieces(widgets).length,
  }
}
