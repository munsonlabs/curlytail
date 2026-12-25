import { readInstall } from '@curlytail/studio/channels'
import { startBridge } from 'example-bridge'
import { createApp } from 'vue'
import App from './App.vue'
import { INSTALL } from './library'
import { openStory } from './open'
import './main.css'

// Read beside the bridge's start, which fetches the stories in a browser, so the library isn't asked for after them.
void readInstall(INSTALL).catch(() => undefined)

void startBridge({ open: (story) => void openStory(story, { publication: globalThis.exampleBridge?.publication }) }).then((bridge) =>
  createApp(App, { bridge }).mount('#app'),
)
