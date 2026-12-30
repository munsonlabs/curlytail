import { definePlugin } from '@curlytail/editor'
import type { WebviewPageContract } from '@curlytail/editor/host'
import PageButton from './PageButton.vue'

// In the editor on a webview's library whose app installs its page: the page itself, whole, popped out from the toolbar.
export const webviewPage = (page: WebviewPageContract) =>
  definePlugin({
    name: 'webview-page',
    toolbar: [{ component: PageButton }],
    provides: { webviewPage: page },
  })
