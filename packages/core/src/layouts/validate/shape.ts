import { isRecord } from '../../definitions/isRecord'
import type { LayoutProblem } from '../../types'

type Json = Record<string, unknown>

const fillProblem = (fill: unknown) => (fill === undefined || isRecord(fill) ? [] : ['A slot\'s "fill" is { where, take, widgets }'])

function slotShapeProblems(slot: unknown, section: number): LayoutProblem[] {
  if (!isRecord(slot)) return [{ message: `Section ${section + 1}'s slots are each an object with an id`, section }]
  return fillProblem(slot.fill).map((message) => ({ message, section }))
}

function sectionShapeProblems(section: unknown, index: number): LayoutProblem[] {
  if (!isRecord(section)) return [{ message: `Section ${index + 1} is an object with its slots`, section: index }]
  if (section.slots === undefined) return []
  if (!Array.isArray(section.slots)) return [{ message: `Section ${index + 1}'s slots are a list`, section: index }]
  return section.slots.flatMap((slot) => slotShapeProblems(slot, index))
}

function variantShapeProblems(variant: unknown): LayoutProblem[] {
  if (!isRecord(variant)) return [{ message: 'Each variant is an object with an id' }]
  const at = (message: string): LayoutProblem => ({ message, ...(typeof variant.id === 'string' && { variant: variant.id }) })
  const problems: LayoutProblem[] = []
  const { overrides, order } = variant
  if (overrides !== undefined && !(isRecord(overrides) && Object.values(overrides).every(isRecord)))
    problems.push(at('"overrides" is an object of changes, by slot or section id'))
  else for (const override of Object.values(overrides ?? {}) as Json[]) problems.push(...fillProblem(override.fill).map(at))
  if (order !== undefined && !Array.isArray(order)) problems.push(at('"order" is a list of slot ids'))
  return problems
}

// What the checks after read without looking: the layout, each section, slot and variant an object, and each list a
// list. A layout with any of these wrong is answered with them alone.
export function layoutShapeProblems(layout: unknown): LayoutProblem[] {
  if (!isRecord(layout)) return [{ message: 'A layout is an object: { "version", "id", "sections" }' }]
  const { sections, variants } = layout
  if (sections !== undefined && !Array.isArray(sections)) return [{ message: 'Sections must be a list' }]
  const problems = (sections ?? []).flatMap(sectionShapeProblems)
  if (variants !== undefined && !Array.isArray(variants)) problems.push({ message: '"variants" is a list of variants' })
  else problems.push(...(variants ?? []).flatMap(variantShapeProblems))
  return problems
}
