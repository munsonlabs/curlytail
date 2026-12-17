import type { Channel } from '@curlytail/sdk/api'
import { definePlugin, lazy } from '@curlytail/editor'

export interface WebviewPageService {
  library: string
  at(channel: Channel): string | undefined
  channels(): Partial<Record<Channel, boolean>>
}

// In the editor on a webview's library whose app installs its page: the Page panel (P), the page itself, whole.
export const webviewPage = (page: WebviewPageService) =>
  definePlugin({
    name: 'webview-page',
    panels: [
      {
        id: 'page',
        label: 'Page',
        icon: 'i-lucide-app-window',
        side: 'end',
        key: 'p',
        width: '22rem',
        component: lazy(() => import('./PagePanel.vue')),
      },
    ],
    provides: { webviewPage: page },
  })
