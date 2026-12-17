import { createApp, h } from 'vue'
import { createKit } from '@curlytail/core'
import { WebviewPart, useWebview } from '@curlytail/releases/channels'

createApp({
  setup() {
    useWebview(createKit({ id: 'reels' }), { webview: 'reels', parts: { overlay: 'clip-overlay' } })
    return () => h('main', h(WebviewPart, { name: 'overlay' }))
  },
}).mount('#page')
