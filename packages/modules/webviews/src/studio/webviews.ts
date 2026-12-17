import { ref } from 'vue'
import type { Definition, LayoutDefinition, TokenValues } from '@curlytail/core'
import { type Host, type LibraryWorkspace, madeOnce } from '@curlytail/editor/host'
import { type DraftsMessage, PUBLISHED_BASE, type PageChannel, pageAt, partOf } from '@curlytail/sdk/api'
import type { AppWebview, Webview, WebviewParts, WebviewToPublish, WebviewsApp } from '../types/index'

export interface PageLook {
  look: TokenValues
  icons: Record<string, unknown>
  layouts: unknown[]
  extensions: string[]
}

// The drafts its page is posted: these widgets in its library's look under their own, with the library's icons and
// the extensions a release would name.
export const pageDrafts = (
  library: string,
  widgets: readonly unknown[],
  vars: TokenValues,
  { look, icons, layouts, extensions }: PageLook,
): DraftsMessage => ({
  library,
  widgets: [...widgets],
  vars: { ...look, ...vars },
  icons,
  layouts,
  extensions,
})

export const webviewLibrary = (owner: string, webview: Pick<AppWebview, 'id'>) => `${owner}.${webview.id}`

const isLayout = (part: unknown): part is { layout: string } => typeof (part as { layout?: unknown } | undefined)?.layout === 'string'

// The parts a webview's page draws that the drafts haven't got, by id: its page would draw nothing there.
export function missingParts(
  webview: Pick<AppWebview, 'parts'>,
  widgets: readonly Pick<Definition, 'id'>[],
  layouts: readonly { id: string }[] = [],
) {
  const has = (part: unknown) => (isLayout(part) ? layouts.some((layout) => layout.id === part.layout) : widgets.some((widget) => widget.id === part))
  return Object.values(webview.parts ?? {}).flatMap((part) => (has(part) ? [] : [isLayout(part) ? part.layout : part]))
}

// The widgets its page draws by name, which stay under their ids: `{ <widget>: <part> }`. A layout part is the layout editor's.
export const keptPartsOf = (webview: Pick<AppWebview, 'parts'>) =>
  Object.fromEntries(Object.entries(webview.parts ?? {}).flatMap(([name, part]) => (isLayout(part) ? [] : [[part, name]])))

// Tried in the studio (`?preview`): the page takes its library and channel from its address.
const tried = (page: string) => `${page}${page.includes('?') ? '&' : '?'}preview`

// A webview's page on its library's channel, where its app installs one.
export const pageOf = (webview: Pick<Webview, 'page' | 'owner'>, channel: PageChannel = 'live') =>
  webview.page ? pageAt(tried(webview.page), webview.owner, channel) : undefined

function workspaceOf(host: Host, webview: Webview, switcher: () => unknown[]): Partial<LibraryWorkspace> & { webview: Webview } {
  const { owner, library } = webview
  const kitted = host.kitFor(owner, webview.kit)
  const look = ref<TokenValues>({})
  return {
    webview,
    owner,
    library,
    client: host.client,
    get kit() {
      return kitted.kit.value
    },
    extensionsRead: kitted.extensionsRead,
    widgets: webview.widgets ?? [],
    layouts: webview.layouts ?? [],
    context: webview.context,
    samples: ref(webview.samples ?? []),
    // Its library's look, under its own.
    look,
    readLook: async () => void (look.value = ((await host.client.theme(owner).catch(() => ({}))) ?? {}) as TokenValues),
    title: webview.name ?? webview.id,
    group: { label: 'Webviews', to: { name: 'webviews', params: { library: owner } } },
    switcher,
    keptParts: keptPartsOf(webview),
    page: { url: pageOf(webview), label: 'The webview', icon: webview.icon ?? 'i-lucide-app-window' },
  }
}

// A library's app's webviews, each the library's own (`<library>.<webview>`), what each is edited with, and what a release takes of them.
export function webviewsService(host: Host) {
  const once = madeOnce()

  function list(owner: string): Webview[] {
    const app = host.appOf(owner) as WebviewsApp | undefined
    return (app?.webviews ?? []).map((given) => ({
      ...given,
      owner,
      library: webviewLibrary(owner, given),
      ...(app?.webviewPages?.[given.id] && { page: app.webviewPages[given.id] }),
    }))
  }

  function webviewOf(id: string): Webview | undefined {
    const part = partOf(id)
    return part && list(part.owner).find((webview) => webview.id === part.part)
  }

  const switcherOf = (webview: Webview) => () => [
    list(webview.owner).map((each) => ({
      label: each.name ?? each.id,
      icon: each.icon ?? 'i-lucide-app-window',
      to: { name: 'dashboard', params: { library: each.library } },
      type: 'checkbox' as const,
      checked: each.id === webview.id,
    })),
    [{ label: 'All webviews', icon: 'i-lucide-app-window', to: { name: 'webviews', params: { library: webview.owner } } }],
  ]

  // Made again for another build of its app, as its kit and parts come with the build.
  function workspaceFor(id: string) {
    const webview = webviewOf(id)
    return webview && once(`${id} ${host.appOf(webview.owner)?.version ?? ''}`, () => workspaceOf(host, webview, switcherOf(webview)))
  }

  // A webview's drafts as the server has them, else its own to start from, in its own look.
  async function savedOf(webview: Webview) {
    const [drafts, layouts, vars] = await Promise.all([
      host.client.drafts(webview.library).catch(() => []) as Promise<Definition[]>,
      host.client.layouts(webview.library).catch(() => null) as Promise<LayoutDefinition[] | null>,
      host.client.theme(webview.library).catch(() => ({})) as Promise<TokenValues>,
    ])
    return { widgets: drafts.length ? drafts : (webview.widgets ?? []), layouts: layouts ?? webview.layouts ?? [], vars: vars ?? {} }
  }

  // Its library's kept extensions, by address, where a module keeps them: a dev link is only the studio's, as no release names it.
  async function keptExtensions(owner: string): Promise<string[]> {
    const extensions = host.service('extensions') as { keptPaths(library: string): Promise<string[]> } | undefined
    const paths = (await extensions?.keptPaths(owner).catch(() => [])) ?? []
    const published = `${host.origin().replace(/\/+$/, '')}${PUBLISHED_BASE}/${owner}/`
    return paths.map((path) => new URL(path, published).href)
  }

  // What its page draws its drafts with besides them: its library's look, icons and extensions, and its layouts as saved.
  async function pageLookOf(id: string): Promise<PageLook | undefined> {
    const webview = webviewOf(id)
    if (!webview) return undefined
    const [saved, look, icons, extensions] = await Promise.all([
      savedOf(webview),
      host.client.theme(webview.owner).catch(() => ({})) as Promise<TokenValues>,
      host.client.icons(webview.owner).catch(() => ({})) as Promise<Record<string, unknown>>,
      keptExtensions(webview.owner),
    ])
    return { look: look ?? {}, icons: icons ?? {}, layouts: saved.layouts, extensions }
  }

  // Each webview's drafts as saved; or why it can't go.
  async function releaseParts(owner: string): Promise<WebviewParts> {
    const parts: Record<string, WebviewToPublish> = {}
    for (const webview of list(owner)) {
      const { widgets, layouts, vars } = await savedOf(webview)
      const missing = missingParts(webview, widgets, layouts)
      if (missing.length)
        return { problem: `${webview.name ?? webview.id} draws ${missing.join(', ')}, which its drafts haven’t got: put it back before publishing.` }
      parts[webview.id] = { kit: webview.kit, widgets, layouts, vars }
    }
    return { parts }
  }

  return { list, webviewOf, workspaceFor, pageLookOf, releaseParts }
}

export type WebviewsService = ReturnType<typeof webviewsService>
