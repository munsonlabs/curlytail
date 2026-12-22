import type { Definition, Kit } from '@curlytail/core'
import { FORMATS, admitLayout, copyFromTemplate, kitLook, lookOrigin, readDefinition } from '@curlytail/core/editing'
import type { AppTemplate, TemplateClient } from '../types'

export const templateOf = (app?: { kit: Kit; widgets?: readonly Definition[]; layouts?: readonly unknown[] }): AppTemplate => ({
  widgets: (app?.widgets ?? []).map((widget) => readDefinition(app!.kit, widget, { to: FORMATS.definition.write }).definition),
  layouts: (app?.layouts ?? []).map((layout) => admitLayout(app!.kit, layout, { check: false }).layout),
  theme: app ? kitLook(app.kit) : {},
})

export async function startLibrary(client: TemplateClient, library: string, { widgets, layouts, theme }: AppTemplate, fromTemplate: boolean) {
  if (fromTemplate && widgets.length) await client.saveDrafts(library, widgets.map(copyFromTemplate))
  // From scratch gets an empty list, not none, so its layouts don't start from the template's.
  await client.saveLayouts(library, fromTemplate ? layouts.map(copyFromTemplate) : [])
  if (fromTemplate) await client.saveThemeTemplate(library, lookOrigin(theme))
}
