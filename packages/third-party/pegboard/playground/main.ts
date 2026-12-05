import { createApp } from 'vue'
import App from './app/App/App.vue'
import { addPlaygroundIcons } from './lib/icons'
import './main.css'

addPlaygroundIcons()
createApp(App).mount('#app')
