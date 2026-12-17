import { createApp, h } from 'vue'
import { createKit } from '@curlytail/core'
import { WebviewPart, useWebview } from '@curlytail/releases/channels'

createApp({
  setup() {
    // The studio's server, as an install names it: where the drafts' kept extensions are published.
    const base = new URL('/test/browser/fixtures', location.href).href
    useWebview(createKit({ id: 'reels' }), { webview: 'reels', parts: { overlay: 'clip-overlay' }, base })
    return () => h('main', h(WebviewPart, { name: 'overlay' }))
  },
}).mount('#page')
