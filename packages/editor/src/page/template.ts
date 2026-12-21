import type { Definition, Kit, TemplateUpdate, Templated } from '@curlytail/core'
import { FORMATS, admitLayout, copyFromTemplate, kitLook, lookOrigin, readDefinition, templateUpdate } from '@curlytail/core/editing'
import type { AppTemplate, DraftStatus, TemplateClient } from '../types'

interface Identified {
  id?: unknown
}

export const templateOf = (app?: { kit: Kit; widgets?: readonly Definition[]; layouts?: readonly unknown[] }): AppTemplate => ({
  widgets: (app?.widgets ?? []).map((widget) => readDefinition(app!.kit, widget, { to: FORMATS.definition.write }).definition),
  layouts: (app?.layouts ?? []).map((layout) => admitLayout(app!.kit, layout, { check: false }).layout),
  theme: app ? kitLook(app.kit) : {},
})

export const missingFromTemplate = <Item extends Identified>(template: readonly Item[], own: readonly Identified[]): Item[] =>
  template.filter((made) => !own.some((mine) => mine.id === made.id))

export const withTemplate = <Item extends Identified>(template: readonly Item[], own: readonly Item[]): Item[] => [
  ...own,
  ...missingFromTemplate(template, own),
]

export async function startLibrary(client: TemplateClient, library: string, { widgets, layouts, theme }: AppTemplate, fromTemplate: boolean) {
  if (fromTemplate && widgets.length) await client.saveDrafts(library, widgets.map(copyFromTemplate))
  // From scratch gets an empty list, not none, so its layouts don't start from the template's.
  await client.saveLayouts(library, fromTemplate ? layouts.map(copyFromTemplate) : [])
  if (fromTemplate) await client.saveThemeTemplate(library, lookOrigin(theme))
}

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
