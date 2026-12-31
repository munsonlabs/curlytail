import { createApp, h } from 'vue'
import { createKit, createRegionBlock } from '@curlytail/core'
import { WebviewPart, useWebview } from '@curlytail/releases/channels'
import { defineWebview } from '@curlytail/sdk/api'

createApp({
  setup() {
    // The studio's server, as an install names it: where the drafts' kept extensions are published.
    const base = new URL('/test/browser/fixtures', location.href).href
    // A spot an editor fills, which the webview adds to the app's kit, as the studio's has it.
    const reels = defineWebview({
      id: 'reels',
      blocks: [createRegionBlock({ type: 'Spot', accepts: ['Text', 'Divider'] })],
      parts: { overlay: 'clip-overlay', extra: 'clip-extra' },
    })
    useWebview(createKit({ id: 'reels' }), { webview: reels, base })
    return () => h('main', [h(WebviewPart, { name: 'overlay' }), h(WebviewPart, { name: 'extra' })])
  },
}).mount('#page')
