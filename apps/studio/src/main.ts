import '@curlytail/pegboard/style.css'
import { addLucideIcons, lucideFromCdn } from '@curlytail/pegboard'
import { createStudioApp } from '@curlytail/studio'
import { builtInApp } from './install/builtInApp'
import { studioModules } from './modules'

// The icons the studio names are built in by the packages that name them; any other (a module's, a kit's) is fetched.
addLucideIcons(lucideFromCdn('0.469.0'))

createStudioApp({ modules: studioModules, app: builtInApp(import.meta.env.VITE_APP_ADDRESS) }).mount('#studio')
