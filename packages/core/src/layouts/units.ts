import { addUnits, idKey, recordsOf } from '../definitions/template/units'
import type { Units } from '../definitions/template/units'
import type { LayoutDefinition, LayoutSection, LayoutVariant } from '../types'
import { sectionsOf } from './sections'

const ROOT = ''
const LAYOUT_SPLIT = ['widths']
const LAYOUT_LEFT_OUT = ['id', 'version', 'sections', 'variants', 'template']
const SLOT_SPLIT = ['span', 'rows', 'fill']
const OVERRIDE_SPLIT = ['span', 'rows', 'fill', 'style']

// A section without an id is known by its place among the base's: on either side, by the base's slots it still holds, or
// else, emptied, by its place.
function sectionKeys(layout: LayoutDefinition, base: LayoutDefinition): string[] {
  const baseSections = sectionsOf(base)
  const sections = sectionsOf(layout)
  const claimed = new Set<number>()
  const claim = (at: number) => (at === -1 || claimed.has(at) || baseSections[at]?.id !== undefined ? undefined : (claimed.add(at), `#${at}`))
  const held = sections.map((section) => {
    if (section.id) return section.id
    const ids = new Set(section.slots.map((slot) => slot.id))
    return claim(baseSections.findIndex((each, at) => !each.id && !claimed.has(at) && each.slots.some((slot) => ids.has(slot.id))))
  })
  return held.map((key, index) => key ?? claim(index) ?? `#new-${index}`)
}

export function layoutToUnits(layout: LayoutDefinition, base: LayoutDefinition): Units {
  const values = new Map<string, unknown>()
  const children = new Map<string, string[]>()
  const parents = new Map<string, string>()
  const words = new Map<string, string>([[ROOT, 'the layout']])
  addUnits(values, { variant: null, node: null }, layout, LAYOUT_SPLIT, LAYOUT_LEFT_OUT)
  values.set(idKey(null, ROOT), ROOT)
  const keys = sectionKeys(layout, base)
  children.set(ROOT, keys)
  sectionsOf(layout).forEach((section, index) => {
    const key = keys[index]!
    parents.set(key, ROOT)
    words.set(key, section.id ? `section "${section.id}"` : `section ${index + 1}`)
    addUnits(values, { variant: null, node: key }, { ...section, id: section.id ?? null }, ['style'], ['slots'])
    children.set(
      key,
      section.slots.map((slot) => slot.id),
    )
    for (const slot of section.slots) {
      parents.set(slot.id, key)
      words.set(slot.id, `slot "${slot.id}"`)
      addUnits(values, { variant: null, node: slot.id }, slot, SLOT_SPLIT, [])
    }
  })
  for (const variant of layout.variants ?? []) {
    addUnits(values, { variant: variant.id, node: null }, variant, [], ['overrides'])
    for (const [id, override] of Object.entries(variant.overrides ?? {}))
      addUnits(values, { variant: variant.id, node: id }, override, OVERRIDE_SPLIT, [])
  }
  return { values, root: ROOT, children, parents, variants: (layout.variants ?? []).map((variant) => variant.id), words }
}

export function layoutFromUnits(units: Units, { version, id }: Pick<LayoutDefinition, 'version' | 'id'>): LayoutDefinition {
  const { own, overridesIn } = recordsOf(units)
  const sections = (units.children.get(ROOT) ?? []).map((key): LayoutSection => {
    const { id: sectionId, ...section } = own(null, key)
    return {
      ...(typeof sectionId === 'string' && { id: sectionId }),
      ...section,
      slots: (units.children.get(key) ?? []).map((slot) => own(null, slot)),
    } as unknown as LayoutSection
  })
  const slots = new Set(sections.flatMap((section) => section.slots.map((slot) => slot.id)))
  const variants = units.variants.map((variantId): LayoutVariant => {
    const { order, ...variant } = own(variantId, null) as unknown as LayoutVariant
    const overrides = overridesIn(variantId)
    return {
      ...variant,
      ...(order && { order: order.filter((each) => slots.has(each)) }),
      ...(Object.keys(overrides).length && { overrides }),
    }
  })
  return { version, id, ...own(null, null), sections, ...(variants.length && { variants }) } as LayoutDefinition
}
