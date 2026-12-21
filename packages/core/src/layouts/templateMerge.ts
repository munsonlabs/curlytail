import { isTemplateOrigin, rebaseOnTemplate, withoutTemplate } from '../definitions/template/fromTemplate'
import { compareUnits, mergeUnits } from '../definitions/template/threeWay'
import { errorsOnly } from '../definitions/validate'
import { upgradeLayout } from '../formats/layoutFormat'
import { WRITE_LAYOUT_VERSION } from '../formats/layoutSteps'
import type { Kit, LayoutDefinition, LayoutTemplateMerge, TemplateComparison, TemplateSide } from '../types'
import { layoutFromUnits, layoutToUnits } from './units'
import { validateLayout } from './validate'

function unitsOf(draft: LayoutDefinition, layout: LayoutDefinition) {
  if (!isTemplateOrigin(draft.template))
    throw new Error(`[curlytail] "${draft.id}" isn't a copy of a template layout, so there's no base to compare it on`)
  const read = (each: LayoutDefinition) => withoutTemplate(upgradeLayout(each, { to: WRITE_LAYOUT_VERSION }).value)
  const base = read(draft.template.base as LayoutDefinition)
  return [layoutToUnits(base, base), layoutToUnits(read(draft), base), layoutToUnits(read(layout), base)] as const
}

export const compareLayoutWithTemplate = (draft: LayoutDefinition, layout: LayoutDefinition): TemplateComparison =>
  compareUnits(...unitsOf(draft, layout))

export function mergeLayoutWithTemplate(
  kit: Kit,
  draft: LayoutDefinition,
  layout: LayoutDefinition,
  picks: Readonly<Record<string, TemplateSide>> = {},
): LayoutTemplateMerge {
  const [base, ours, theirs] = unitsOf(draft, layout)
  const { units, clashes } = mergeUnits(base, ours, theirs, picks)
  const merged = layoutFromUnits(units, { version: WRITE_LAYOUT_VERSION, id: draft.id })
  const unpicked = clashes.filter((clash) => !picks[clash.id])
  return { layout: rebaseOnTemplate(merged, layout), unpicked, errors: errorsOnly(validateLayout(kit, merged)) }
}
