import { defineModule, type Host, type ReleasesContract, type WebviewsContract } from '@curlytail/editor/host'
import { webviewPage } from './studio/webviewPage'
import { pageOf, type WebviewsService, webviewsService } from './studio/webviews'

export type { WebviewsService } from './studio/webviews'
export type { AppWebview, Webview } from './types/index'

const webviewsOf = (host: Host) => host.service<WebviewsService>('webviews')!

// A library whose app has webviews, and isn't one of them.
const hasWebviews = (host: Host, library: string) => webviewsOf(host).list(library).length > 0 && !webviewsOf(host).webviewOf(library)

const channelsOf = (host: Host, library: string) => host.service<ReleasesContract>('releases')?.channelsOf(library) ?? {}

export default defineModule({
  name: 'webviews',
  pages: [
    {
      path: 'libraries/:library/webviews',
      name: 'webviews',
      component: () => import('./studio/WebviewsPage.vue'),
      tab: {
        label: 'Webviews',
        icon: 'i-lucide-app-window',
        order: 40,
        shows: hasWebviews,
        count: (host, library) => webviewsOf(host).list(library).length,
      },
    },
  ],
  parts: { 'library-overview': () => import('./studio/WebviewOverview.vue') },
  provides: (host) => ({ webviews: webviewsService(host) satisfies WebviewsContract }),
  workspaceFor: (host, library) => webviewsOf(host).workspaceFor(library),
  addressRows: (host) => webviewsOf(host).addressRows(),
  plugin: (host) => {
    const webview = webviewsOf(host).webviewOf(host.library)
    if (!webview?.page) return undefined
    return webviewPage({
      library: host.library,
      at: (channel) => pageOf(webview, channel),
      channels: () => ({ drafts: true, live: true, ...channelsOf(host, webview.owner) }),
      pageLook: () => webviewsOf(host).pageLookOf(host.library),
    })
  },
})
