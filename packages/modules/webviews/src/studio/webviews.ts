import { type Ref, ref } from 'vue'
import type { LayoutDefinition, TokenValues } from '@curlytail/core'
import { type Host, type LibraryWorkspace, type PageLook, type WebviewParts, madeOnce } from '@curlytail/editor/host'
import { type DraftsMessage, PUBLISHED_BASE, type PageChannel, STUDIO_PLACEHOLDER, pageAt, partOf } from '@curlytail/sdk/api'
import { keptPartsOf, savedDrafts, webviewLibrary, webviewParts } from '../parts'
import type { AppWebview, Webview, WebviewsApp } from '../types/index'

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

// Tried in the studio (`?preview`): the page takes its library and channel from its address.
const tried = (page: string) => `${page}${page.includes('?') ? '&' : '?'}preview`

// A webview's page on its library's channel, where its app installs one.
export const pageOf = (webview: Pick<Webview, 'page' | 'owner'>, channel: PageChannel = 'live') =>
  webview.page ? pageAt(tried(webview.page), webview.owner, channel) : undefined

// The studio's own address in a page previewed with it (`{studio}`), as in the app's page, for the files it publishes.
const withStudio = (host: Pick<Host, 'origin'>, page: string | undefined) => page?.replaceAll(STUDIO_PLACEHOLDER, host.origin().replace(/\/+$/, ''))

function workspaceOf(host: Host, webview: Webview, kept: Ref<Record<string, string>>): Partial<LibraryWorkspace> {
  const { owner } = webview
  const kitted = host.kitFor(owner, webview.kit)
  const ownerLook = ref<TokenValues>({})
  return {
    owner,
    get kit() {
      return kitted.kit.value
    },
    extensionsRead: kitted.extensionsRead,
    widgets: webview.widgets ?? [],
    layouts: webview.layouts ?? [],
    context: webview.context,
    samples: ref(webview.samples ?? []),
    ownerLook,
    readOwnerLook: async () => void (ownerLook.value = (await host.client.theme(owner).catch(() => ({}))) as TokenValues),
    title: webview.name ?? webview.id,
    get keptParts() {
      return kept.value
    },
    page: {
      get url() {
        return pageOf(webview)
      },
      // On another of its library's apps: where that one's install has its page.
      urlIn: (app: string) => {
        const page = withStudio(host, host.service('app')?.pagesOf(owner, app)?.webviewPages[webview.id])
        return page && pageOf({ owner, page })
      },
      label: 'The webview',
      icon: webview.icon ?? 'i-lucide-app-window',
    },
  }
}

const addressName = (webview: Pick<AppWebview, 'id'>) => `webview-${webview.id}`

// A library's app's webviews, each the library's own (`<library>.<webview>`), what each is edited with, and what a release takes of them.
export function webviewsService(host: Host) {
  const once = madeOnce()

  // Each opens where its library's app installs its page, else at the address Settings keeps for it.
  function list(owner: string): Webview[] {
    const app = host.appOf(owner) as WebviewsApp | undefined
    return (app?.webviews ?? []).map((given) => ({
      ...given,
      owner,
      library: webviewLibrary(owner, given),
      get page() {
        return withStudio(host, app?.webviewPages?.[given.id] ?? host.settings.addressOf(addressName(given)))
      },
    }))
  }

  function webviewOf(id: string): Webview | undefined {
    const part = partOf(id)
    return part && list(part.owner).find((webview) => webview.id === part.part)
  }

  // The widgets its page draws by name, kept: by the app's layouts till the drafts' are read (`readKeptParts`).
  const keptOf = (webview: Webview) => once(`kept ${webview.library}`, () => ref(keptPartsOf(webview, webview.layouts)))

  // Made again for another build of its app, as its kit and parts come with the build.
  function workspaceFor(id: string) {
    const webview = webviewOf(id)
    return webview && once(`${id} ${host.appOf(webview.owner)?.version ?? ''}`, () => workspaceOf(host, webview, keptOf(webview)))
  }

  // What's kept by its drafts' layouts, as a release reads them, so a widget a layout's been given since is kept too.
  async function readKeptParts(id: string) {
    const webview = webviewOf(id)
    const layouts = webview && (await host.client.layouts(webview.library).catch(() => null))
    if (webview && Array.isArray(layouts)) keptOf(webview).value = keptPartsOf(webview, layouts as LayoutDefinition[])
  }

  // Its library's kept extensions, by address, where a module keeps them: a dev link is only the studio's, as no release names it.
  async function keptExtensions(owner: string): Promise<string[]> {
    const extensions = host.service('extensions')
    const paths = (await extensions?.keptPaths(owner).catch(() => [])) ?? []
    const published = `${host.origin().replace(/\/+$/, '')}${PUBLISHED_BASE}/${owner}/`
    return paths.map((path) => new URL(path, published).href)
  }

  // What its page draws its drafts with besides them: its library's look, icons and extensions, and its layouts as saved.
  async function pageLookOf(id: string): Promise<PageLook | undefined> {
    const webview = webviewOf(id)
    if (!webview) return undefined
    const [saved, look, icons, extensions] = await Promise.all([
      savedDrafts(host.client, webview, webview.library),
      host.client.theme(webview.owner).catch(() => ({})) as Promise<TokenValues>,
      host.client.icons(webview.owner).catch(() => ({})) as Promise<Record<string, unknown>>,
      keptExtensions(webview.owner),
    ])
    return { look, icons, layouts: saved.layouts, extensions }
  }

  // Each webview's drafts as saved; or why it can't go.
  const releaseParts = (owner: string): Promise<WebviewParts> => webviewParts(host.client, owner, list(owner))

  // Settings' addresses: a row for each webview of any library's app, once each, for an app that installs no page of it.
  function addressRows() {
    const apps = [undefined, ...host.libraries.value.map((library) => library.id)].map((library) => host.appOf(library) as WebviewsApp | undefined)
    const every = apps.flatMap((app) => app?.webviews ?? [])
    const unique = every.filter((webview, at) => every.findIndex((other) => other.id === webview.id) === at)
    return unique.map((webview) => ({
      name: addressName(webview),
      label: webview.name ?? webview.id,
      description: 'Its page, for an app that installs none of its own',
      icon: webview.icon ?? 'i-lucide-app-window',
    }))
  }

  // What a webview's library tells the AI, over its app's: nothing for any other library.
  const aiOf = (library: string) => webviewOf(library)?.ai

  return { list, webviewOf, workspaceFor, readKeptParts, pageLookOf, releaseParts, addressRows, aiOf }
}

export type WebviewsService = ReturnType<typeof webviewsService>

// Its own parts read all of it, where the map types it only as far as other modules may rely on it.
export const webviewsOf = (host: Pick<Host, 'service'>) => host.service('webviews') as WebviewsService
