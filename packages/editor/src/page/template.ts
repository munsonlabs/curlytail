import type { Definition, Kit } from '@curlytail/core'
import { FORMATS, copyFromTemplate, readDefinition } from '@curlytail/core/editing'
import type { AppTemplate, TemplateClient } from '../types'

interface Identified {
  id?: unknown
}

export const templateOf = (app?: { kit: Kit; widgets?: readonly Definition[]; layouts?: readonly unknown[] }): AppTemplate => ({
  widgets: (app?.widgets ?? []).map((widget) => readDefinition(app!.kit, widget, { to: FORMATS.definition.write }).definition),
  layouts: [...(app?.layouts ?? [])],
})

export const missingFromTemplate = <Item extends Identified>(template: readonly Item[], own: readonly Identified[]): Item[] =>
  template.filter((made) => !own.some((mine) => mine.id === made.id))

export const withTemplate = <Item extends Identified>(template: readonly Item[], own: readonly Item[]): Item[] => [
  ...own,
  ...missingFromTemplate(template, own),
]

export async function startLibrary(client: TemplateClient, library: string, { widgets, layouts }: AppTemplate, fromTemplate: boolean) {
  if (fromTemplate && widgets.length) await client.saveDrafts(library, widgets.map(copyFromTemplate))
  // From scratch gets an empty list, not none, so its layouts don't start from the template's.
  await client.saveLayouts(library, fromTemplate ? layouts : [])
}
