import { createLibraryLoader } from '@curlytail/core'

/** Where the studio publishes an app's widgets, and where the app reads them. */
export const publishedFolder = (appId) => `/published/${appId}/`

/** Every widget published for the app, read as the app reads them; none when nothing is. */
export async function publishedWidgets(kit, appId) {
  const loader = createLibraryLoader(kit, `${publishedFolder(appId)}index.json`)
  const index = await loader.ready.catch(() => undefined)
  if (!index) return []
  await Promise.allSettled(index.widgets.map((entry) => loader.load(entry.id)))
  return loader.definitions.value
}
