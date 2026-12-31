import type { AppJson, LoadedApp, StudioEntry } from './types/index'

export const STUDIO_ENTRY = 'studio/index.js'
export const STUDIO_STYLESHEET = 'studio/style.css'

export const baseOf = (address: string, appJson: AppJson) => new URL(appJson.base ?? '', `${address}/`).href

// Each whole, with the query it's previewed with where the app gives one: its `{studio}` and `{library}` left for the studio.
export const webviewPagesOf = (appJson: AppJson, address: string) =>
  Object.fromEntries(
    Object.entries(appJson.webviews).map(([webview, page]) => {
      const whole = new URL(page, `${address}/`).href
      const query = appJson.webviewPreviews?.[webview]
      return [webview, query ? `${whole.replace(/\?.*$/, '')}${query}` : whole]
    }),
  )

export const noStudioEntry = (appJson: AppJson, address: string) =>
  appJson.files.includes(STUDIO_ENTRY) ? undefined : `${address}/app.json names no ${STUDIO_ENTRY}: build the app again with its studio entry.`

export function appFrom<Entry extends StudioEntry>(entry: Entry, appJson: AppJson, address: string): Entry & LoadedApp {
  const { id, name, version, label } = appJson
  const lists = { samples: entry.samples ?? [], widgets: entry.widgets ?? [] }
  const webviewPages = webviewPagesOf(appJson, address)
  return { ...entry, ...lists, id, name: entry.name ?? name, address, version, ...(label && { label }), webviewPages }
}
