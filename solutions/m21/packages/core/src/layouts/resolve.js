import { hasTest, ifHolds } from '../definitions/match.js'
import { BASE_VARIANT } from '../definitions/variants.js'
import { sectionsOf } from './sections.js'

/** What a layout variant can change of a slot, and of a section. */
export const SLOT_FIELDS = ['span', 'rows', 'fill', 'pin', 'widget', 'variant', 'hidden']
export const SECTION_FIELDS = ['style']

// As a widget's: a variant whose rule tests nothing is drawn only when pinned.
const ruleHolds = (variant, read) => hasTest(variant.when?.if) && ifHolds(variant.when.if, read)

function pickVariant(layout, read, pinned) {
  const variants = layout.variants ?? []
  if (pinned) return variants.find((variant) => variant.id === pinned)
  return variants.find((variant) => ruleHolds(variant, read))
}

/** A section as a variant draws it: each slot's overrides over it, the hidden gone, the rest in the variant's `order`. */
function sectionIn(section, variant) {
  const overrides = variant?.overrides ?? {}
  const rank = new Map((variant?.order ?? []).map((id, index) => [id, index]))
  const style = section.id ? overrides[section.id]?.style : undefined
  const slots = section.slots
    .map((slot) => ({ ...slot, ...overrides[slot.id] }))
    .filter((slot) => !slot.hidden)
    .sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity))
  return { ...section, ...(style && { style: { ...section.style, ...style } }), slots }
}

/**
 * A layout as it's drawn for the app's context (read by `read`): `{ layout, variant }`, the variant `pinned`, else the
 * first whose rule holds, over its base; `variant` is `base` when none does. Never changes the layout it's given.
 */
export function resolveLayout(layout, read, pinned) {
  const variant = pickVariant(layout, read, pinned)
  return { layout: { ...layout, sections: sectionsOf(layout).map((section) => sectionIn(section, variant)) }, variant: variant?.id ?? BASE_VARIANT }
}
