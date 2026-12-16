import { hasTest, ifHolds } from '../definitions/match'
import type { ValueReader } from '../definitions/match'
import { BASE_VARIANT } from '../definitions/variants'
import type { LayoutDefinition, LayoutSection, LayoutSlot, LayoutVariant, ResolvedLayout, SectionOverride } from '../types'
import { sectionsOf } from './sections'

export const SLOT_FIELDS = ['span', 'rows', 'fill', 'pin', 'widget', 'variant', 'hidden'] as const

export const SECTION_FIELDS = ['style'] as const

// As a widget's: a variant whose rule checks nothing is drawn only when pinned.
const ruleHolds = (variant: LayoutVariant, read: ValueReader): boolean => hasTest(variant.when?.if) && ifHolds(variant.when.if, read)

function pickVariant(layout: LayoutDefinition, read: ValueReader, pinned: string | undefined): LayoutVariant | undefined {
  const variants = layout.variants ?? []
  if (pinned) return variants.find((variant) => variant.id === pinned)
  return variants.find((variant) => ruleHolds(variant, read))
}

function sectionIn(section: LayoutSection, variant: LayoutVariant | undefined): LayoutSection {
  const overrides = variant?.overrides ?? {}
  const rank = new Map((variant?.order ?? []).map((id, index) => [id, index]))
  const style = section.id ? (overrides[section.id] as SectionOverride | undefined)?.style : undefined
  const slots = section.slots
    .map((slot): LayoutSlot => ({ ...slot, ...overrides[slot.id] }))
    .filter((slot) => !slot.hidden)
    .sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity))
  return { ...section, ...(style && { style: { ...section.style, ...style } }), slots }
}

export function resolveLayout(layout: LayoutDefinition, read: ValueReader, pinned?: string): ResolvedLayout {
  const variant = pickVariant(layout, read, pinned)
  return { layout: { ...layout, sections: sectionsOf(layout).map((section) => sectionIn(section, variant)) }, variant: variant?.id ?? BASE_VARIANT }
}
