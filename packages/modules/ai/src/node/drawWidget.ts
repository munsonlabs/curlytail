import { createSSRApp, h } from 'vue'
import { Widget } from '@curlytail/core'
import { withVars } from '@curlytail/core/editing'
import type { Kit } from '@curlytail/core'
import { pictureOfMarkup } from '../site'
import type { Picture, WidgetDrawing } from '../types/index'

// A widget drawn as the studio draws it, its markup made here with this process's Vue and the app's kit, then pictured
// in the browser a site is read with.

export interface DrawnWith {
  kit: Kit
  // Core's stylesheet and the app's own, as text: what a page drawing the kit has.
  stylesheets: readonly string[]
}

const page = (markup: string, stylesheets: readonly string[]) =>
  `<!doctype html><html><head><meta charset="utf-8">${stylesheets.map((css) => `<style>${css}</style>`).join('')}<style>body{margin:0}</style></head><body><div>${markup}</div></body></html>`

export async function drawWidget(
  { kit, stylesheets }: DrawnWith,
  { widget, components, vars, sample, width }: WidgetDrawing,
): Promise<Picture | undefined> {
  const { renderToString } = await import('vue/server-renderer')
  const drawn = createSSRApp({
    render: () => h(Widget, { kit: withVars(kit, vars), definition: widget, definitions: components, data: sample, eager: true }),
  })
  return pictureOfMarkup(page(await renderToString(drawn), stylesheets), width)
}
