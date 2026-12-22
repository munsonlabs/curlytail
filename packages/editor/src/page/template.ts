import type { Definition, TemplateUpdate, Templated } from '@curlytail/core'
import { templateUpdate } from '@curlytail/core/editing'
import type { DraftStatus } from '../types'

interface Identified {
  id?: unknown
}

export const isTemplatedWidget = (item: Templated): item is Definition => 'root' in item

export const missingFromTemplate = <Item extends Identified>(template: readonly Item[], own: readonly Identified[]): Item[] =>
  template.filter((made) => !own.some((mine) => mine.id === made.id))

// What the app's template, as this build has it, has changed of each widget or layout copied from it, by its id.
export function templateUpdates<Item extends Templated>(items: readonly Item[], template: readonly Item[]): Map<string, TemplateUpdate<Item>> {
  const updates = new Map<string, TemplateUpdate<Item>>()
  for (const item of items) {
    const update = templateUpdate(item, template)
    if (update) updates.set(item.id, update)
  }
  return updates
}

export const templateStatus = (update: TemplateUpdate<Templated> | undefined): DraftStatus | undefined =>
  update && (update.gone ? { label: 'No longer in the template', color: 'neutral' } : { label: 'Template updated', color: 'info' })

// The template's now of a copy it changed, where the copy was edited (or not) since.
export function changedTemplate<Item extends Templated>(updates: ReadonlyMap<string, TemplateUpdate<Item>>, item: Item, edited: boolean) {
  const update = updates.get(item.id)
  return update && !update.gone && update.edited === edited ? update.now : undefined
}
