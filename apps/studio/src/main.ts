import '@curlytail/pegboard/style.css'
import { addLucideIcons, lucideFromCdn } from '@curlytail/pegboard'
import { builtInApp } from '@curlytail/builds/studio'
import { createStudioApp, readStudioConfig, signIn } from '@curlytail/studio'
import { studioModules } from './modules'

// The icons the studio names are built in by the packages that name them; any other (a module's, a kit's) is fetched.
addLucideIcons(lucideFromCdn('0.469.0'))

// Its API and its sign-in are `/studio.json`'s, read on its own address, so one build is any studio; signed in first
// when it names a provider, as its API answers nobody else.
async function start() {
  const { config, problem } = await readStudioConfig()
  if (!config) {
    console.error(problem)
    document.querySelector('#studio')!.textContent = problem
    return
  }
  const session = config.oidc ? await signIn(config.oidc) : undefined
  // A library edits with the app it names (Settings → Apps); one naming none, with the app built in, when there is one.
  const app = builtInApp(import.meta.env.VITE_APP_ADDRESS)
  createStudioApp({ modules: studioModules, app, server: config.api, session }).mount('#studio')
}

void start()
