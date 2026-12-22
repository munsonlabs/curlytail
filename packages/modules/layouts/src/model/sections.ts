import type { LayoutDefinition, SectionOverride, StyleValues } from '@curlytail/core'
import { allSlots, clone, freeId, sectionsOf } from '@curlytail/core/editing'
import type { BandProperty, EditedLayout } from '../types'
import { newSlot } from './slots'
import { variantOf } from './variants'

// Going round, a pinned item is gone after the first pass.
export function setRepeat(layout: LayoutDefinition, section: number, repeat: boolean | number): LayoutDefinition {
  if (!layout.sections[section]) return layout
  const next = clone(layout)
  const target = next.sections[section]!
  if (repeat === true || (typeof repeat === 'number' && repeat >= 1)) target.repeat = repeat === true ? true : Math.round(repeat)
  else {
    delete target.repeat
    delete target.stack
  }
  if (target.repeat)
    for (const slot of target.slots)
      if (slot.pin !== undefined) {
        delete slot.pin
        slot.fill = { take: 1 }
      }
  return next
}

// Only a section that repeats has passes to stack into columns.
export function setStack(layout: LayoutDefinition, section: number, stack: boolean): LayoutDefinition {
  if (!layout.sections[section]) return layout
  const next = clone(layout)
  const target = next.sections[section]!
  if (stack && target.repeat) target.stack = true
  else delete target.stack
  return next
}

export function addSection(layout: LayoutDefinition): EditedLayout {
  const next = clone(layout)
  const slot = newSlot(next)
  next.sections.push({ slots: [slot], repeat: true })
  return { layout: next, id: slot.id }
}

const overrideOf = (layout: LayoutDefinition, variant: string | undefined, id: string | undefined): SectionOverride | undefined =>
  id ? (variantOf(layout, variant)?.overrides?.[id] as SectionOverride | undefined) : undefined

export function sectionStyle(layout: LayoutDefinition, variant: string | undefined, section: number): StyleValues | undefined {
  const own = sectionsOf(layout)[section]
  const style = { ...own?.style, ...overrideOf(layout, variant, own?.id)?.style }
  return Object.keys(style).length ? style : undefined
}

function withValue(style: StyleValues | undefined, property: BandProperty, value: string | undefined): StyleValues | undefined {
  const { [property]: _, ...rest } = style ?? {}
  const next = value === undefined || value === '' ? rest : { ...rest, [property]: value }
  return Object.keys(next).length ? next : undefined
}

const freeSectionId = (layout: LayoutDefinition): string =>
  freeId(new Set([...allSlots(layout).map((slot) => slot.id), ...layout.sections.flatMap((each) => (each.id ? [each.id] : []))]), 'section')

// In a variant, its override finds the section by id, so a section without one is given one.
export function setSectionStyle(
  layout: LayoutDefinition,
  variant: string | undefined,
  section: number,
  property: BandProperty,
  value: string | undefined,
): LayoutDefinition {
  if (!layout.sections[section] || (variant && !variantOf(layout, variant))) return layout
  const next = clone(layout)
  const target = next.sections[section]!
  const inVariant = variantOf(next, variant)
  if (!inVariant) {
    const style = withValue(target.style, property, value)
    if (style) target.style = style
    else delete target.style
    return next
  }
  target.id ??= freeSectionId(layout)
  const overrides = (inVariant.overrides ??= {})
  const style = withValue((overrides[target.id] as SectionOverride | undefined)?.style, property, value)
  if (style) overrides[target.id] = { style }
  else delete overrides[target.id]
  if (!Object.keys(overrides).length) delete inVariant.overrides
  return next
}

export function removeSectionStyle(layout: LayoutDefinition, variant: string | undefined, section: number): LayoutDefinition {
  if (!layout.sections[section]) return layout
  const next = clone(layout)
  const target = next.sections[section]!
  if (!variant) delete target.style
  const variants = variant ? [variantOf(next, variant)].filter((each) => !!each) : (next.variants ?? [])
  for (const each of variants) {
    if (target.id && each.overrides) delete each.overrides[target.id]
    if (each.overrides && !Object.keys(each.overrides).length) delete each.overrides
  }
  return next
}
