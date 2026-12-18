import { hasTest, ifHolds } from './match.js'
import { STATES } from './states.js'

/** What a widget draws when no variant applies: its definition as it's written. */
export const BASE_VARIANT = 'base'

/**
 * A widget's sizes, by the width it's drawn at (its own, never the screen's), widest first, each from the width it
 * starts at.
 */
const WIDGET_SIZES = [
  ['wide', 500],
  ['medium', 300],
  ['narrow', 0],
]

/** A variant's `size` rule's names, each with the widths it covers: `max` is null for the last. */
export const SIZES = WIDGET_SIZES.map(([size, min], i) => ({ size, min, max: i ? WIDGET_SIZES[i - 1][1] - 1 : null })).reverse()

/** The size a width is: narrow under 300, medium under 500, wide from there. */
export function widthToSize(width) {
  return WIDGET_SIZES.find(([, min]) => width >= min)[0]
}

/** The variant with that id, or nothing (for `base`, or one the definition hasn't got). */
export function findVariant(definition, id) {
  return id && id !== BASE_VARIANT ? definition.variants?.find((v) => v.id === id) : undefined
}

/** What a widget draws in, as a list: one variant's id, or one of each group's, separated by spaces. */
export const variantIds = (active) => (active ?? '').split(/\s+/).filter((id) => id && id !== BASE_VARIANT)

/** A record with `over`'s entries over `base`'s, where `null` takes the base's away. Undefined when nothing's left. */
function mergeNullable(base, over) {
  if (!over) return base
  const merged = { ...base }
  for (const [key, value] of Object.entries(over)) {
    if (value === null) delete merged[key]
    else merged[key] = value
  }
  return Object.keys(merged).length ? merged : undefined
}

/** `children` in the order `order` names them, any it doesn't name after, as they were. */
function sortChildren(children, order) {
  if (!order?.length) return children
  const rank = new Map(order.map((id, i) => [id, i]))
  return [...children].sort((a, b) => (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length))
}

/** What an override merges into a node, entry by entry: its props, bindings, style and each state's look. */
const MERGED = ['props', 'bind', 'style', ...STATES]

/** Always a copy: `applyVariant` replaces `children` on the result, which must never reach the base. */
function applyOverride(node, override) {
  const next = { ...node }
  if (!override) return next
  for (const key of MERGED) {
    if (!override[key]) continue
    const merged = mergeNullable(node[key], override[key])
    if (merged) next[key] = merged
    else delete next[key]
  }
  // A list of rules has no keys to merge by: the variant's replaces the node's, and `null` takes it away.
  if (override.styleWhen === null) delete next.styleWhen
  else if (override.styleWhen) next.styleWhen = override.styleWhen
  return next
}

/** One variant over a definition: its overrides by node id, its `vars` over the definition's. */
function applyOne(definition, variant) {
  const overrides = variant.overrides ?? {}
  const visit = (node) => {
    const override = overrides[node.id]
    if (override?.hidden && node.id !== definition.root.id) return null
    const next = applyOverride(node, override)
    if (node.children)
      next.children = sortChildren(node.children, override?.order)
        .map(visit)
        .filter(Boolean)
    return next
  }
  return { ...definition, vars: { ...definition.vars, ...variant.vars }, root: visit(definition.root) }
}

/**
 * The definition with the variants `active` names applied (one id, or one of each group's separated by spaces): each
 * in the definition's order whatever order they're named in, a later one's overrides over an earlier's. Each override,
 * by node id, merges `props`, `bind`, `style`, `hover`, `pressed` and `focus` (a `null` taking an entry away), replaces
 * `styleWhen`, and may hide the node or `order` its children. The definition itself when none applies; never changed.
 * The root is never hidden: showing nothing is the app's call.
 */
export function applyVariant(definition, active) {
  const named = variantIds(active)
  const applied = (definition.variants ?? []).filter((variant) => named.includes(variant.id))
  if (!applied.length) return definition
  const { variants: _, ...rest } = definition
  return applied.reduce(applyOne, rest)
}

/**
 * Whether a variant's rule (`when`) holds: every check it makes, and at least one. `ctx` is the widget's `width`, its
 * `scheme` (`light` or `dark`) and `readValue` for its bindings, as an `if` reads them.
 */
export function ruleMatches(rule, ctx) {
  if (!rule) return false
  const checks = []
  if (hasTest(rule.if)) checks.push(ifHolds(rule.if, ctx.readValue))
  if (rule.size?.length) checks.push(ctx.width != null && rule.size.includes(widthToSize(ctx.width)))
  if (rule.minWidth != null) checks.push(ctx.width != null && ctx.width >= rule.minWidth)
  if (rule.maxWidth != null) checks.push(ctx.width != null && ctx.width <= rule.maxWidth)
  if (rule.scheme) checks.push(ctx.scheme === rule.scheme)
  return checks.length > 0 && checks.every(Boolean)
}

/**
 * The first variant whose rule holds in each `group` (those with no group are one group, as every variant was before
 * groups), the groups together in the definition's order separated by spaces: `"wide breaking"`. Undefined when none
 * holds.
 */
export function matchVariant(definition, ctx) {
  const picked = new Map()
  for (const variant of definition.variants ?? []) {
    const group = variant.group ?? ''
    if (!picked.has(group) && ruleMatches(variant.when, ctx)) picked.set(group, variant.id)
  }
  return picked.size ? [...picked.values()].join(' ') : undefined
}
