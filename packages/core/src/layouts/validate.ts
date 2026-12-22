import { isTemplateOrigin } from '../definitions/template/fromTemplate'
import { isRecord } from '../definitions/isRecord'
import { LAYOUT_VERSION } from '../formats/layoutFormat'
import { featureProblem, unknownFeatures } from '../formats/features'
import { versionProblem } from '../formats/steps'
import type { Kit, LayoutCheckOptions, LayoutDefinition, LayoutProblem, LayoutSection, LayoutVariant, SectionOverride, SlotOverride } from '../types'
import { SECTION_FIELDS, SLOT_FIELDS } from './resolve'
import { allSlots, sectionsOf } from './sections'
import { bandProblems } from './validate/bands'
import { ruleChecker } from './validate/rules'
import type { RuleProblem } from './validate/rules'
import { layoutShapeProblems } from './validate/shape'
import { slotProblems } from './validate/slots'

type At = Omit<LayoutProblem, 'message'>

interface Known {
  slots: Set<string>
  sections: Set<string>
  repeating: Set<string>
}

const isFullWidths = (widths: unknown): boolean => isRecord(widths) && Object.values(widths).every((width) => width === 'full')

const isRepeat = (repeat: unknown): boolean => repeat === undefined || repeat === true || (Number.isInteger(repeat) && (repeat as number) >= 1)

function layoutProblems(layout: LayoutDefinition, columns: number): string[] {
  const problems: string[] = []
  if (layout.version !== LAYOUT_VERSION) problems.push(versionProblem('layout', layout.version, LAYOUT_VERSION))
  const features = featureProblem(unknownFeatures(layout, 'layout'))
  if (features) problems.push(features)
  if (!Number.isInteger(columns) || columns < 1 || columns > 24) problems.push('Columns must be a whole number from 1 to 24')
  if (layout.widths !== undefined && !isFullWidths(layout.widths))
    problems.push('Widths name widgets whose items take a row of their own, as { "<widget>": "full" }')
  if (layout.template !== undefined && !isTemplateOrigin(layout.template))
    problems.push('"template" is the template layout it was copied from: { "id", "fingerprint", "base" }')
  return problems
}

function sectionProblems(section: LayoutSection, index: number, known: Known): string[] {
  const problems: string[] = []
  if (!section.slots?.length) problems.push(`Section ${index + 1} needs slots`)
  if (section.id !== undefined) {
    if (typeof section.id !== 'string' || !section.id) problems.push(`Section ${index + 1}'s id must be a name`)
    else if (known.sections.has(section.id)) problems.push(`Duplicate section "${section.id}"`)
    known.sections.add(section.id)
  }
  problems.push(...bandProblems(section.style))
  if (!isRepeat(section.repeat)) problems.push(`Section ${index + 1} repeats true (while items last) or a whole number of times`)
  if (section.stack !== undefined && section.stack !== true) problems.push(`Section ${index + 1} stacks its slots in columns with stack: true`)
  else if (section.stack && !section.repeat) problems.push(`Section ${index + 1} stacks its slots in columns only when it repeats`)
  return problems
}

export function validateLayout(kit: Kit, layout: LayoutDefinition, { definitions }: LayoutCheckOptions = {}): LayoutProblem[] {
  const shape = layoutShapeProblems(layout)
  if (shape.length) return shape
  const problems: LayoutProblem[] = []
  const at = (where: At) => (message: string) => problems.push({ message, ...where })
  const columns = layout.columns ?? 12
  const widgets = definitions && new Set(definitions.map((definition) => definition.id))
  layoutProblems(layout, columns).forEach(at({}))
  if (!allSlots(layout).length) return [...problems, { message: 'A layout needs slots' }]

  const known: Known = { slots: new Set(), sections: new Set(), repeating: new Set() }
  const pinned = new Map<string, string>()
  sectionsOf(layout).forEach((section, index) => {
    sectionProblems(section, index, known).forEach(at({ section: index }))
    for (const slot of section.slots ?? []) {
      if (!slot.id) {
        at({ section: index })('A slot needs an id')
        continue
      }
      const atSlot = at({ slot: slot.id })
      if (known.slots.has(slot.id)) atSlot(`Duplicate slot "${slot.id}"`)
      known.slots.add(slot.id)
      if (section.repeat) known.repeating.add(slot.id)
      slotProblems(slot, columns, widgets).forEach(atSlot)
      if (slot.pin === undefined) continue
      // One item goes in one place: going round, or pinned again, it'd be found gone.
      if (section.repeat) atSlot("A slot in a repeating section can't pin an item")
      const first = pinned.get(slot.pin)
      if (first) atSlot(`Item "${slot.pin}" is pinned in "${first}" already`)
      else pinned.set(slot.pin, slot.id)
    }
  })
  for (const id of known.sections) if (known.slots.has(id)) at({})(`A section and a slot are both "${id}": a variant overrides one by it`)

  const ruleProblems = ruleChecker(kit)
  if (layout.match !== undefined && !Array.isArray(layout.match)) at({})('"match" is a list of tests on the app\'s context')
  else
    for (const test of layout.match ?? [])
      for (const { message, severity } of ruleProblems(test)) problems.push({ message: `Match: ${message}`, ...(severity && { severity }) })
  for (const variant of layout.variants ?? [])
    variantProblems(variant, known, columns, widgets, ruleProblems).forEach((problem) => problems.push(problem))
  return problems
}

function variantProblems(
  variant: LayoutVariant,
  known: Known,
  columns: number,
  widgets: ReadonlySet<string> | undefined,
  ruleProblems: (test: unknown) => RuleProblem[],
): LayoutProblem[] {
  const problems: LayoutProblem[] = []
  const at = (where: At) => (message: string) => problems.push({ message, variant: variant.id, ...where })
  if (variant.when?.if !== undefined)
    for (const { message, severity } of ruleProblems(variant.when.if)) problems.push({ message, variant: variant.id, ...(severity && { severity }) })
  for (const [id, override] of Object.entries(variant.overrides ?? {})) {
    const fields = Object.keys(override)
    if (known.sections.has(id)) {
      const other = fields.find((field) => !(SECTION_FIELDS as readonly string[]).includes(field))
      if (other) at({})(`A section's "${other}" can't be overridden: only its style`)
      bandProblems((override as SectionOverride).style).forEach(at({}))
      continue
    }
    if (!known.slots.has(id)) {
      at({})(`Overrides "${id}", which isn't a slot or a section`)
      continue
    }
    const slot = override as SlotOverride
    const atSlot = at({ slot: id })
    const other = fields.find((field) => !(SLOT_FIELDS as readonly string[]).includes(field))
    if (other) atSlot(`A slot's "${other}" can't be overridden`)
    slotProblems(slot, columns, widgets).forEach(atSlot)
    if (known.repeating.has(id) && slot.pin !== undefined) atSlot("A slot in a repeating section can't pin an item")
  }
  for (const id of variant.order ?? []) if (!known.slots.has(id)) at({})(`Orders "${id}", which isn't a slot`)
  return problems
}
