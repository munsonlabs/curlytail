import { startBridge } from 'harbour-bridge'
import { heraldCurlytail } from 'harbour-curlytail'
import { createApp } from 'vue'
import App from './App.vue'
import { openStory } from './open'
import './front.css'

void startBridge({ open: (story) => openStory(story) }).then((bridge) => createApp(App, { bridge }).use(heraldCurlytail, { bridge }).mount('#app'))
