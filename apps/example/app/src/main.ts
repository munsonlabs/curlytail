import { startBridge } from 'example-bridge'
import { createApp } from 'vue'
import App from './App.vue'
import { openStory } from './open'
import './main.css'

void startBridge({ open: (story) => void openStory(story, { publication: globalThis.exampleBridge?.publication }) }).then((bridge) =>
  createApp(App, { bridge }).mount('#app'),
)
