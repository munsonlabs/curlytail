import type { Definition } from '@curlytail/core'
import { isComponent } from '@curlytail/core/definitions'
import type { InsertGroup, InsertItem } from '@curlytail/pegboard/drag'
import type { FillEntry } from '../types'

export interface FillItem extends InsertItem {
  entry: FillEntry
}

export function insertGroups(definitions: readonly Definition[]): InsertGroup<FillItem>[] {
  const any: FillItem = {
    key: 'any',
    label: 'Any item',
    icon: 'i-lucide-asterisk',
    description: 'No widget asked for',
    entry: 'any',
    drag: { fill: 'any' },
  }
  const widgets = definitions
    .filter((definition) => !isComponent(definition))
    .map((definition): InsertGroup<FillItem> => {
      const name = definition.name ?? definition.id
      const own: FillItem = {
        key: definition.id,
        label: 'By its rules',
        icon: 'i-lucide-layout-template',
        description: `${name}'s items, in the variant its rules pick`,
        keywords: [name],
        entry: { widget: definition.id },
        drag: { fill: { widget: definition.id } },
      }
      const variants = (definition.variants ?? []).map((variant): FillItem => ({
        key: `${definition.id}:${variant.id}`,
        label: variant.id,
        icon: 'i-lucide-git-branch',
        description: `${name}'s items, drawn ${variant.id}`,
        keywords: [name],
        entry: { widget: definition.id, variant: variant.id },
        drag: { fill: { widget: definition.id, variant: variant.id } },
      }))
      return { label: name, items: [own, ...variants] }
    })
  return [{ label: 'Any', items: [any] }, ...widgets]
}
