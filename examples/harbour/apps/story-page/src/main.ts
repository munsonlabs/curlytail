import { startBridge } from 'harbour-bridge'
import { createApp } from 'vue'
import App from './App.vue'
import './page.css'

void startBridge().then((bridge) => createApp(App, { bridge, install: import.meta.env.CURLYTAIL_INSTALL }).mount('#app'))
