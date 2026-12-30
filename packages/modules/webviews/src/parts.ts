import type { Definition, LayoutDefinition, TokenValues } from '@curlytail/core'
import { isLayoutPart } from '@curlytail/sdk/api'
import type { Client } from '@curlytail/sdk/client'
import type { WebviewParts, WebviewToPublish } from '@curlytail/editor/host'
import type { AppWebview } from './types/index'

export type DraftsReader = Pick<Client, 'drafts' | 'layouts' | 'theme'>

export const webviewLibrary = (owner: string, webview: Pick<AppWebview, 'id'>) => `${owner}.${webview.id}`

type Laid = { id: string; sections?: readonly { slots?: readonly { widget?: string }[] }[] }

// The widgets a layout pins to its slots, each drawn there whatever the page's items.
const pinnedIn = (layout: Laid) => [
  ...new Set((layout.sections ?? []).flatMap((section) => (section.slots ?? []).flatMap((slot) => (slot.widget ? [slot.widget] : [])))),
]

// The parts a webview's page draws that the drafts haven't got, by id: its page would draw nothing there. A layout part
// needs the widgets its slots pin as well, so a page laid out by its parts never has a hole.
export function missingParts(webview: Pick<AppWebview, 'parts'>, widgets: readonly Pick<Definition, 'id'>[], layouts: readonly Laid[] = []) {
  const hasWidget = (id: string) => widgets.some((widget) => widget.id === id)
  return Object.values(webview.parts ?? {}).flatMap((part) => {
    if (!isLayoutPart(part)) return hasWidget(part) ? [] : [part]
    const layout = layouts.find((each) => each.id === part.layout)
    return layout ? pinnedIn(layout).filter((id) => !hasWidget(id)) : [part.layout]
  })
}

// The widgets its page draws by name, which stay under their ids: `{ <widget>: <part> }`. A layout part is the layout
// editor's, and keeps the widgets its slots pin, as its page draws them by it.
export function keptPartsOf(webview: Pick<AppWebview, 'parts' | 'layouts'>) {
  const layouts = (webview.layouts ?? []) as Laid[]
  return Object.fromEntries(
    Object.entries(webview.parts ?? {}).flatMap(([name, part]) => {
      if (!isLayoutPart(part)) return [[part, name]]
      const layout = layouts.find((each) => each.id === part.layout)
      return layout ? pinnedIn(layout).map((widget) => [widget, name]) : []
    }),
  )
}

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
