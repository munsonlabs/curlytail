import { reactive } from 'vue'
import { definePlugin } from '@curlytail/editor'
import type { WebviewPageContract } from '@curlytail/editor/host'
import PageButton from './PageButton.vue'

// In the editor on a webview's library whose app installs its page: the page itself, whole, popped out from the toolbar.
export function webviewPage(page: WebviewPageContract) {
  // Opened by its button, or from ⋯ once the toolbar has folded the button away: the panel's drawn by the button either way.
  const shown = reactive({ open: false })
  return definePlugin({
    name: 'webview-page',
    toolbarStart: [
      {
        component: PageButton,
        props: { shown },
        menu: () => ({ label: 'The page', icon: 'i-lucide-app-window', onSelect: () => (shown.open = true) }),
      },
    ],
    provides: { webviewPage: page },
  })
}
