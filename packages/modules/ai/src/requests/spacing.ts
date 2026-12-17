import type { Definition, StyleValues, TreeNode } from '@curlytail/core'
import { nodesOf } from './nodes'
import { type Look, cssText, pixelsOf } from './sizes'

// Whether what a widget draws keeps room between its parts: no two pieces touching with nothing between them, nothing
// laid bare over a picture flush against its edge, no label with a background whose words touch it. Worked out from the
// definition and the theme's sizes, not drawn: advice, said once. Components count, as the chips and flags most often
// drawn tight.

// The least room, in pixels, between two pieces, or between something over a picture and its edge.
const LEAST = 4

const CONTAINERS = new Set(['Stack', 'Repeat', 'Card', 'Grid', 'Box'])
// What a widget shows, as against what arranges it: two of these touching is what reads as cramped.
const CONTENT = new Set(['Text', 'Image', 'Icon', 'IconButton', 'Button', 'Badge', 'Avatar', 'Link', 'Time', 'Rating'])
// Words beside or over words are parted by their own spaces and line height, often tightly on purpose.
const WORDS = new Set(['Text', 'Time', 'Link'])

// A size as pixels, a missing one as none, one it can't read (a token it can't resolve, a percentage) as room.
function sizeOf(value: unknown, look: Look): number | undefined {
  const text = cssText(value)
  if (!text) return undefined
  // A plain number, as CSS's 0 is, counts as pixels.
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text)
  return pixelsOf(text, look) ?? Infinity
}

const isContent = (node: TreeNode, components: Set<string>) => CONTENT.has(node.type) || components.has(node.type)

// Any margin or padding of a few pixels, on any side, logical sides too.
const keepsRoom = (node: TreeNode, look: Look) =>
  Object.entries(node.style ?? {}).some(
    ([name, value]) =>
      /^(margin|padding)(-|$)/.test(name) &&
      String(value)
        .trim()
        .split(/\s+/)
        .some((part) => (sizeOf(part, look) ?? 0) >= LEAST),
  )

// Two pieces of content side by side, or one under another, with no gap and neither keeping room of its own. Words
// beside words, and children that are containers spacing themselves (a picture beside a padded body), are left out.
function noGap(node: TreeNode, look: Look, components: Set<string>): boolean {
  if (!CONTAINERS.has(node.type) || (sizeOf(node.props?.gap, look) ?? Infinity) >= LEAST) return false
  const flow = (node.children ?? []).filter((child) => child.style?.position !== 'absolute')
  const touching = (a: TreeNode, b: TreeNode) =>
    isContent(a, components) && isContent(b, components) && !(WORDS.has(a.type) && WORDS.has(b.type)) && !keepsRoom(a, look) && !keepsRoom(b, look)
  return flow.some((child, i) => i > 0 && touching(flow[i - 1]!, child))
}

// Its padding across (left and right, logical sides too), the least of them.
function paddingAcross(style: StyleValues = {}, look: Look): number {
  const parts = String(style.padding ?? '0')
    .trim()
    .split(/\s+/)
  let [left, right] = [parts[3] ?? parts[1] ?? parts[0], parts[1] ?? parts[0]].map((part) => sizeOf(part, look) ?? 0) as [number, number]
  for (const [name, value] of Object.entries(style)) {
    if (/^padding-(left|inline-start|inline)$/.test(name)) left = sizeOf(value, look) ?? left
    if (/^padding-(right|inline-end|inline)$/.test(name)) right = sizeOf(value, look) ?? right
  }
  return Math.min(left, right)
}

const hasBackground = (style: StyleValues = {}) =>
  Object.entries(style).some(([name, value]) => /^background(-color)?$|^--w-[\w-]*bg$/.test(name) && !/^(transparent|none)$/.test(String(value)))

// A tab or a chip: a background of its own and its words padded off its edge.
const padded = (node: TreeNode, look: Look) => hasBackground(node.style) && paddingAcross(node.style, look) >= LEAST

// Laid bare over a picture, flush against the edge it's anchored to. One stretched edge to edge (a scrim) is meant to
// touch, and a padded tab sits in the corner on purpose.
function flush(node: TreeNode, look: Look): boolean {
  const style = node.style ?? {}
  if (style.position !== 'absolute' || padded(node, look)) return false
  const side = (name: string) => sizeOf(style[name], look) ?? sizeOf(style.inset, look)
  const [top, right, bottom, left] = ['top', 'right', 'bottom', 'left'].map(side)
  const across = (a: number | undefined, b: number | undefined) => a !== undefined && b !== undefined
  // On each axis, the side it's anchored to: the one given, or the corner (0) when neither is.
  const tight = (a: number | undefined, b: number | undefined) => !across(a, b) && (a ?? b ?? 0) < LEAST
  return tight(top, bottom) || tight(left, right)
}

// A label with a background whose words touch its edge across, neither it nor its words padded. Only across: a small
// label is often set by its line height.
function unpadded(node: TreeNode, look: Look): boolean {
  if (!hasBackground(node.style)) return false
  if (WORDS.has(node.type)) return paddingAcross(node.style, look) < LEAST
  const words = (node.children ?? []).filter((child) => WORDS.has(child.type))
  return words.length > 0 && paddingAcross(node.style, look) < LEAST && !words.every((child) => keepsRoom(child, look))
}

// The parts of `widgets` (components too) drawn with no room, each with what to change.
export function spacingAdvice(widgets: readonly Definition[], look: Look): string[] {
  const components = new Set(widgets.filter((widget) => widget.kind === 'component').map((widget) => widget.id))
  return widgets.flatMap((widget) =>
    nodesOf(widget.root).flatMap((node) => [
      ...(noGap(node, look, components)
        ? [
            `"${widget.id}": "${node.id}" sets pieces touching, with no room between them (a gap of "${String(node.props?.gap)}"): give it a gap from the space steps (var(--w-space-1) or more), as the site's pictures show`,
          ]
        : []),
      ...(flush(node, look)
        ? [
            `"${widget.id}": "${node.id}" is laid over the picture flush against its edge: inset it by the site's offset ("top" and "left", or the corner it's in, var(--w-space-2) or more)`,
          ]
        : []),
      ...(unpadded(node, look)
        ? [
            `"${widget.id}": "${node.id}" has a background its words touch at the sides: pad it across (var(--w-space-1) or more each side), as the site's pictures show`,
          ]
        : []),
    ]),
  )
}
