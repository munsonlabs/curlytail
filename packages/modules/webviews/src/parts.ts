import type { Definition, LayoutDefinition, TokenValues } from '@curlytail/core'
import { isLayoutPart } from '@curlytail/sdk/api'
import type { Client } from '@curlytail/sdk/client'
import type { WebviewParts, WebviewToPublish } from '@curlytail/editor/host'
import type { AppWebview } from './types/index'

export type DraftsReader = Pick<Client, 'drafts' | 'layouts' | 'theme'>

export const webviewLibrary = (owner: string, webview: Pick<AppWebview, 'id'>) => `${owner}.${webview.id}`

// The parts a webview's page draws that the drafts haven't got, by id: its page would draw nothing there.
export function missingParts(
  webview: Pick<AppWebview, 'parts'>,
  widgets: readonly Pick<Definition, 'id'>[],
  layouts: readonly { id: string }[] = [],
) {
  const has = (part: unknown) =>
    isLayoutPart(part) ? layouts.some((layout) => layout.id === part.layout) : widgets.some((widget) => widget.id === part)
  return Object.values(webview.parts ?? {}).flatMap((part) => (has(part) ? [] : [isLayoutPart(part) ? part.layout : part]))
}

// The widgets its page draws by name, which stay under their ids: `{ <widget>: <part> }`. A layout part is the layout editor's.
export const keptPartsOf = (webview: Pick<AppWebview, 'parts'>) =>
  Object.fromEntries(Object.entries(webview.parts ?? {}).flatMap(([name, part]) => (isLayoutPart(part) ? [] : [[part, name]])))

// A webview's drafts as the server has them, else its own to start from, in its own look. One that couldn't be read
// throws, so a release never takes its template's in place of what was saved.
export async function savedDrafts(client: DraftsReader, webview: AppWebview, library: string) {
  const [drafts, layouts, vars] = await Promise.all([
    client.drafts(library) as Promise<Definition[]>,
    client.layouts(library) as Promise<LayoutDefinition[] | null>,
    client.theme(library) as Promise<TokenValues>,
  ])
  return { widgets: drafts.length ? drafts : (webview.widgets ?? []), layouts: layouts ?? webview.layouts ?? [], vars: vars ?? {} }
}

// What a release of `owner` takes of each of its app's webviews, its drafts as saved; or why it can't go.
export async function webviewParts(client: DraftsReader, owner: string, webviews: readonly AppWebview[] = []): Promise<WebviewParts> {
  const parts: Record<string, WebviewToPublish> = {}
  for (const webview of webviews) {
    const { widgets, layouts, vars } = await savedDrafts(client, webview, webviewLibrary(owner, webview))
    const missing = missingParts(webview, widgets, layouts)
    if (missing.length)
      return { problem: `${webview.name ?? webview.id} draws ${missing.join(', ')}, which its drafts haven’t got: put it back before publishing.` }
    parts[webview.id] = { kit: webview.kit, widgets, layouts, vars }
  }
  return { parts }
}
