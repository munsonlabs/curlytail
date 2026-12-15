import { createLibraryLoader } from '@curlytail/core'
import type { Definition, Kit } from '@curlytail/core'

export const publishedFolder = (appId: string) => `/published/${appId}/`

export async function publishedWidgets(kit: Kit, appId: string): Promise<Definition[]> {
  const loader = createLibraryLoader(kit, `${publishedFolder(appId)}index.json`)
  const index = await loader.ready.catch(() => undefined)
  if (!index) return []
  await Promise.allSettled(index.widgets.map((entry) => loader.load(entry.id)))
  return loader.definitions.value
}
