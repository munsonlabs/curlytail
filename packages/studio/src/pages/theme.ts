import type { Definition } from '@curlytail/core'
import { matchDefinition } from '@curlytail/core/definitions'

const MAX_SHOWN = 8

// One for each widget a sample's for, in the library's order, so the look is seen on what readers get.
export function previewWidgets(drafts: readonly Definition[], samples: readonly unknown[]) {
  const widgets = drafts.filter((draft) => draft.kind !== 'component')
  const shown: { definition: Definition; sample: unknown }[] = []
  for (const sample of samples) {
    const definition = matchDefinition(sample, widgets)
    if (definition && !shown.some((each) => each.definition.id === definition.id)) shown.push({ definition, sample })
  }
  return shown.toSorted((a, b) => drafts.indexOf(a.definition) - drafts.indexOf(b.definition)).slice(0, MAX_SHOWN)
}

export function changedTokens(before: Record<string, unknown>, after: Record<string, unknown>) {
  const names = new Set([...Object.keys(before), ...Object.keys(after)])
  return [...names].filter((name) => before[name] !== after[name]).length
}
