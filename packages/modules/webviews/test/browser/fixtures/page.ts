import { createApp, h } from 'vue'
import { createKit, createRegionBlock } from '@curlytail/core'
import { WebviewPart, useWebview } from '@curlytail/releases/channels'

createApp({
  setup() {
    // The studio's server, as an install names it: where the drafts' kept extensions are published.
    const base = new URL('/test/browser/fixtures', location.href).href
    // A spot an editor fills, as the studio's kit has it.
    const kit = createKit({ id: 'reels', blocks: [createRegionBlock({ type: 'Spot', accepts: ['Text', 'Divider'] })] })
    useWebview(kit, { webview: 'reels', parts: { overlay: 'clip-overlay', extra: 'clip-extra' }, base })
    return () => h('main', [h(WebviewPart, { name: 'overlay' }), h(WebviewPart, { name: 'extra' })])
  },
}).mount('#page')
