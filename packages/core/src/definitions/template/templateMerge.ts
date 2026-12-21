import { WRITE_DEFINITION_VERSION } from '../../formats/definitionSteps'
import type { Definition, Kit, TemplateComparison, TemplateMerge, TemplateSide } from '../../types'
import { isTemplateOrigin, rebaseOnTemplate, withoutTemplate } from './fromTemplate'
import { readDefinition } from '../read'
import { compareUnits, mergeUnits } from './threeWay'
import { fromUnits, toUnits } from './units'
import { errorsOnly, validateDefinition } from '../validate'

function threeOf(kit: Kit, draft: Definition, widget: Definition): [Definition, Definition, Definition] {
  if (!isTemplateOrigin(draft.template))
    throw new Error(`[curlytail] "${draft.id}" isn't a copy of a template widget, so there's no base to compare it on`)
  const read = (definition: Definition) => withoutTemplate(readDefinition(kit, definition, { to: WRITE_DEFINITION_VERSION }).definition)
  return [read(draft.template.base), read(draft), read(widget)]
}

export function compareWithTemplate(kit: Kit, draft: Definition, widget: Definition): TemplateComparison {
  const [base, ours, theirs] = threeOf(kit, draft, widget)
  return compareUnits(toUnits(base), toUnits(ours), toUnits(theirs))
}

export function mergeWithTemplate(
  kit: Kit,
  draft: Definition,
  widget: Definition,
  picks: Readonly<Record<string, TemplateSide>> = {},
): TemplateMerge {
  const [base, ours, theirs] = threeOf(kit, draft, widget)
  const { units, clashes } = mergeUnits(toUnits(base), toUnits(ours), toUnits(theirs), picks)
  const merged = fromUnits(units, { version: Math.max(ours.version, theirs.version), id: ours.id })
  const definition = rebaseOnTemplate(merged, widget)
  const unpicked = clashes.filter((clash) => !picks[clash.id])
  return { definition, unpicked, errors: errorsOnly(validateDefinition(kit, definition)) }
}
