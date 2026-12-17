import '@curlytail/pegboard/style.css'
import { addLucideIcons, lucideFromCdn } from '@curlytail/pegboard'
import { builtInApp } from '@curlytail/builds/studio'
import { createStudioApp } from '@curlytail/studio'
import { studioModules } from './modules'

// The icons the studio names are built in by the packages that name them; any other (a module's, a kit's) is fetched.
addLucideIcons(lucideFromCdn('0.469.0'))

// A library edits with the app it names (Settings → Apps); one naming none, with the app built in, when there is one.
createStudioApp({ modules: studioModules, app: builtInApp(import.meta.env.VITE_APP_ADDRESS) }).mount('#studio')
