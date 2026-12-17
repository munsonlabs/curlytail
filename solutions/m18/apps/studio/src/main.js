import { createStudioApp } from '@curlytail/studio'
import { builtInApp } from './install/builtInApp.js'
import { studioModules } from './modules.js'

createStudioApp({ modules: studioModules, app: builtInApp(import.meta.env.VITE_APP_ADDRESS) }).mount('#studio')
