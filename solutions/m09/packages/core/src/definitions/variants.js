import { hasTest, ifHolds } from './match.js'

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

/** Always a copy: `applyVariant` replaces `children` on the result, which must never reach the base. */
function applyOverride(node, override) {
  const next = { ...node }
  if (!override) return next
  if (override.props) next.props = mergeNullable(node.props, override.props)
  if (override.bind) next.bind = mergeNullable(node.bind, override.bind)
  for (const key of ['props', 'bind']) if (!next[key]) delete next[key]
  return next
}

/**
 * The definition with a variant applied: each of its `overrides`, by node id, over that node (`props` and `bind`, a
 * `null` taking an entry away; `hidden`; `order`, its children's ids), and its `vars` over the definition's. The
 * definition itself when the variant is `base` or one it hasn't got; never changed. The root is never hidden: showing
 * nothing is the app's call.
 */
export function applyVariant(definition, id) {
  const variant = findVariant(definition, id)
  if (!variant) return definition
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

  const { variants: _, ...rest } = definition
  return { ...rest, vars: { ...definition.vars, ...variant.vars }, root: visit(definition.root) }
}

/**
 * Whether a variant's rule (`when`) holds: every check it makes, and at least one. `ctx` is the widget's `width` and
 * `readValue` for its bindings, as an `if` reads them.
 */
export function ruleMatches(rule, ctx) {
  if (!rule) return false
  const checks = []
  if (hasTest(rule.if)) checks.push(ifHolds(rule.if, ctx.readValue))
  if (rule.size?.length) checks.push(ctx.width != null && rule.size.includes(widthToSize(ctx.width)))
  if (rule.minWidth != null) checks.push(ctx.width != null && ctx.width >= rule.minWidth)
  if (rule.maxWidth != null) checks.push(ctx.width != null && ctx.width <= rule.maxWidth)
  return checks.length > 0 && checks.every(Boolean)
}

/** The id of the first variant whose rule holds, or undefined when none does. */
export function matchVariant(definition, ctx) {
  return definition.variants?.find((variant) => ruleMatches(variant.when, ctx))?.id
}
