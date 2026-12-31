import { createSSRApp, h } from 'vue'
import { Widget } from '@curlytail/core'
import { withVars } from '@curlytail/core/editing'
import { pictureOfMarkup } from '../site'
import type { Picture, WidgetDrawing } from '../types/index'

// A widget drawn as the studio draws it, its markup made here with this process's Vue and its library's kit, then
// pictured in the browser a site is read with.

const page = (markup: string, stylesheets: readonly string[]) =>
  `<!doctype html><html><head><meta charset="utf-8">${stylesheets.map((css) => `<style>${css}</style>`).join('')}<style>body{margin:0}</style></head><body><div>${markup}</div></body></html>`

export async function drawWidget(
  // Core's stylesheet and the app's own, as text: what a page drawing the kit has.
  stylesheets: readonly string[],
  { kit, widget, components, vars, sample, width }: WidgetDrawing,
): Promise<Picture | undefined> {
  const { renderToString } = await import('vue/server-renderer')
  const drawn = createSSRApp({
    render: () => h(Widget, { kit: withVars(kit, vars), definition: widget, definitions: components, data: sample, eager: true }),
  })
  return pictureOfMarkup(page(await renderToString(drawn), stylesheets), width)
}
