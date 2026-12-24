import { readFile } from 'node:fs/promises'
import { type DrawnWith, type WidgetDrawing, drawWidget } from '@curlytail/ai/node'
import type { NodeApp } from '@curlytail/builds/node'

// Core's stylesheet: copied into the bundle's folder as it's built (vite.config.ts), a folder up from the chunk this
// code is bundled in; or core's own in Curlytail's repo, where the command runs from source.
const CORE_STYLESHEETS = ['./style.css', '../style.css', '../../core/src/theme/styles.css']

async function coreStylesheet(): Promise<string> {
  for (const place of CORE_STYLESHEETS) {
    const text = await readFile(new URL(place, import.meta.url), 'utf8').catch(() => undefined)
    if (text !== undefined) return text
  }
  return ''
}

async function appStylesheet(app: NodeApp): Promise<string> {
  if (!app.stylesheet) return ''
  const answer = await fetch(app.stylesheet).catch(() => undefined)
  return answer?.ok ? answer.text() : ''
}

// A widget drawn with the app's kit and both stylesheets, which are read the first time one's drawn.
export function widgetDrawer(app: NodeApp) {
  let drawnWith: Promise<DrawnWith> | undefined
  return async (drawing: WidgetDrawing) => {
    drawnWith ??= Promise.all([coreStylesheet(), appStylesheet(app)]).then((stylesheets) => ({ kit: app.kit, stylesheets }))
    return drawWidget(await drawnWith, drawing)
  }
}
